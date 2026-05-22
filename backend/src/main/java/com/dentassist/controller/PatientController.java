package com.dentassist.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.dto.response.DashboardResponse;
import com.dentassist.service.NotificationService;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.dto.response.AppointmentReportResponse;
import com.dentassist.dto.response.BillResponse;
import com.dentassist.entity.Appointment;
import com.dentassist.entity.Patient;
import com.dentassist.repository.AppointmentRepository;
import com.dentassist.repository.PatientRepository;
import com.dentassist.security.UserPrincipal;
import com.dentassist.service.AppointmentService;
import com.dentassist.service.BillService;

@RestController
@RequestMapping("/api/patient")
@CrossOrigin(origins = "http://localhost:3000")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private BillService billService;

    @GetMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> getMyProfile(Authentication authentication) {
        Patient patient = getPatient(authentication);
        UserResponse response = toUserResponse(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Profile fetched", response));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> updateMyProfile(Authentication authentication,
            @RequestBody Patient update) {
        Patient patient = getPatient(authentication);
        if (update.getFirstName() != null)
            patient.setFirstName(update.getFirstName());
        if (update.getLastName() != null)
            patient.setLastName(update.getLastName());
        if (update.getPhoneNumber() != null)
            patient.setPhoneNumber(update.getPhoneNumber());
        if (update.getDateOfBirth() != null)
            patient.setDateOfBirth(update.getDateOfBirth());
        // Do not allow changing email via this endpoint
        if (update.getProfileImageDataUrl() != null) {
            patient.setProfileImageDataUrl(update.getProfileImageDataUrl());
        }
        Patient saved = patientRepository.save(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Profile updated", toUserResponse(saved)));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> getDashboard(Authentication authentication) {
        Patient patient = getPatient(authentication);

        DashboardResponse dashboard = new DashboardResponse();
        dashboard.setProfile(toUserResponse(patient));

        long total = appointmentRepository.countByPatient(patient);
        dashboard.setTotalAppointments((int) total);

        LocalDate today = LocalDate.now();
        List<Appointment> upcoming = appointmentRepository
                .findByPatientAndAppointmentDateGreaterThanEqualOrderByAppointmentDateAscAppointmentTimeAsc(
                        patient, today);
        // Adjust count by time within the current day
        java.time.LocalTime now = java.time.LocalTime.now();
        int upcomingCount = (int) upcoming.stream()
                .filter(a -> a.getAppointmentDate().isAfter(today)
                        || (a.getAppointmentDate().isEqual(today) && a.getAppointmentTime().isAfter(now)))
                .count();
        dashboard.setUpcomingCount(upcomingCount);

        int pastCount = (int) Math.max(0, total - upcomingCount);
        dashboard.setPastCount(pastCount);

        if (!upcoming.isEmpty()) {
            Appointment next = upcoming.get(0);
            DashboardResponse.NextAppointment na = new DashboardResponse.NextAppointment();
            na.setDate(next.getAppointmentDate());
            na.setTime(next.getAppointmentTime());
            na.setServiceType(next.getServiceType());
            na.setStatus(next.getStatus().name());
            dashboard.setNextAppointment(na);
        }

        List<AppointmentResponse> recent = appointmentRepository
                .findTop5ByPatientOrderByAppointmentDateDescAppointmentTimeDesc(patient).stream()
                .map(a -> {
                    AppointmentResponse r = new AppointmentResponse();
                    r.setId(a.getId());
                    r.setAppointmentDate(a.getAppointmentDate());
                    r.setAppointmentTime(a.getAppointmentTime());
                    r.setStatus(a.getStatus());
                    r.setServiceType(a.getServiceType());
                    r.setDoctorPreference(a.getDoctorPreference());
                    r.setReasonForVisit(a.getReasonForVisit());
                    r.setEmergencyContact(a.getEmergencyContact());
                    r.setMedicalHistory(a.getMedicalHistory());
                    r.setNotes(a.getNotes());
                    return r;
                }).collect(Collectors.toList());
        dashboard.setRecentAppointments(recent);

        // Unread notifications
        int unread = (int) notificationService.getUnreadCount(patient);
        dashboard.setUnreadNotifications(unread);

        return ResponseEntity.ok(new ApiResponse(true, "Dashboard fetched", dashboard));
    }

    public static class DeleteAccountRequest {
        public String password;

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> deleteMyAccount(Authentication authentication,
            @RequestBody DeleteAccountRequest body) {
        Patient patient = getPatient(authentication);
        if (body == null || body.getPassword() == null || body.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Password is required"));
        }
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                    patient.getEmail(), body.getPassword()));
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(401).body(new ApiResponse(false, "Invalid password"));
        }

        appointmentRepository.deleteByPatient(patient);
        patientRepository.delete(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Account deleted"));
    }

    private Patient getPatient(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String email = principal.getUsername();
        return patientRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
    }

    private UserResponse toUserResponse(Patient p) {
        UserResponse r = new UserResponse();
        r.setId(p.getId());
        r.setEmail(p.getEmail());
        r.setFirstName(p.getFirstName());
        r.setLastName(p.getLastName());
        r.setPhoneNumber(p.getPhoneNumber());
        r.setDateOfBirth(p.getDateOfBirth());
        r.setRole(p.getRole());
        r.setProfileImageDataUrl(p.getProfileImageDataUrl());
        return r;
    }

    @GetMapping("/bills-and-reports")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> getMyBillsAndReports(Authentication authentication) {
        try {
            Patient patient = getPatient(authentication);
            
            // Get all bills for this patient (only confirmed ones)
            List<BillResponse> allBills = billService.getBillsByPatientId(patient.getId());
            List<BillResponse> confirmedBills = allBills.stream()
                    .filter(bill -> Boolean.TRUE.equals(bill.getConfirmed()))
                    .collect(Collectors.toList());
            
            // Get appointment reports for each confirmed bill
            List<AppointmentReportResponse> reports = confirmedBills.stream()
                    .map(bill -> {
                        try {
                            return appointmentService.getAppointmentReport(bill.getAppointmentId());
                        } catch (Exception e) {
                            System.err.println("Error fetching report for appointment " + bill.getAppointmentId() + ": " + e.getMessage());
                            return null;
                        }
                    })
                    .filter(report -> report != null)
                    .collect(Collectors.toList());
            
            // Combine into response
            java.util.Map<String, Object> result = new java.util.HashMap<>();
            result.put("bills", confirmedBills);
            result.put("reports", reports);
            
            return ResponseEntity.ok(new ApiResponse(true, "Bills and reports retrieved successfully", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving bills and reports: " + e.getMessage(), null));
        }
    }
}


