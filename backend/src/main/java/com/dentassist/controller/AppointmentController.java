package com.dentassist.controller;

import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.request.AppointmentRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.entity.Patient;
import com.dentassist.repository.PatientRepository;
import com.dentassist.security.UserPrincipal;
import com.dentassist.service.AppointmentService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:3000")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private PatientRepository patientRepository;

    // Public endpoint used by homepage/multi-step form
    @PostMapping
    public ResponseEntity<ApiResponse> createPublic(@Valid @RequestBody AppointmentRequest request,
            Authentication authentication) {
        // If authenticated as patient, associate the appointment to the patient account
        if (authentication != null && authentication.isAuthenticated()) {
            try {
                Patient patient = getPatient(authentication);
                AppointmentResponse response =
                        appointmentService.createPatientAppointment(patient, request);
                return ResponseEntity.ok(new ApiResponse(true, "Appointment created", response));
            } catch (Exception ignored) {
                // fall through to public creation if not a patient
            }
        }

        AppointmentResponse response = appointmentService.createPublicAppointment(request);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment created", response));
    }

    // Authenticated patient creates an appointment
    @PostMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> createMyAppointment(
            @Valid @RequestBody AppointmentRequest request, Authentication authentication) {
        Patient patient = getPatient(authentication);
        AppointmentResponse response =
                appointmentService.createPatientAppointment(patient, request);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment created", response));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> myAppointments(Authentication authentication) {
        Patient patient = getPatient(authentication);
        List<AppointmentResponse> list = appointmentService.getMyAppointments(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Appointments fetched", list));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> updateMyAppointment(@PathVariable Long id,
            @Valid @RequestBody AppointmentRequest request, Authentication authentication) {
        Patient patient = getPatient(authentication);
        AppointmentResponse response = appointmentService.updateMyAppointment(patient, id, request);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment updated", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> deleteMyAppointment(@PathVariable Long id,
            Authentication authentication) {
        Patient patient = getPatient(authentication);
        appointmentService.deleteMyAppointment(patient, id);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment deleted"));
    }

    // Patient cancels with 1-hour rule
    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> cancelMyAppointment(@PathVariable Long id,
            @RequestParam(value = "reason", required = false) String reason,
            Authentication authentication) {
        Patient patient = getPatient(authentication);
        AppointmentResponse response = appointmentService.cancelMyAppointment(patient, id, reason);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment cancelled", response));
    }

    // Admin/Receptionist: list all appointments
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER','DENTIST','NURSE','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> listAllAppointments() {
        List<AppointmentResponse> list = appointmentService.getAllAppointments();
        return ResponseEntity.ok(new ApiResponse(true, "All appointments fetched", list));
    }

    // Admin/Receptionist: list appointments by date
    @GetMapping("/by-date")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER','DENTIST','NURSE','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> listByDate(@RequestParam("date") String dateStr) {
        LocalDate date = LocalDate.parse(dateStr);
        List<AppointmentResponse> list = appointmentService.getAppointmentsByDate(date);
        return ResponseEntity.ok(new ApiResponse(true, "Appointments for date fetched", list));
    }

    // Approvals and doctor assignment
    @PutMapping("/{id}/approve-time")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER','DENTIST','NURSE','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> approveTime(@PathVariable Long id,
            @RequestParam("approved") boolean approved) {
        AppointmentResponse r = appointmentService.approveTime(id, approved);
        return ResponseEntity.ok(new ApiResponse(true, "Time approval updated", r));
    }

    @PutMapping("/{id}/approve-doctor")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER','DENTIST','NURSE','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> approveDoctor(@PathVariable Long id,
            @RequestParam("approved") boolean approved) {
        AppointmentResponse r = appointmentService.approveDoctor(id, approved);
        return ResponseEntity.ok(new ApiResponse(true, "Doctor approval updated", r));
    }

    // Receptionist rejects appointment
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> reject(@PathVariable Long id,
            @RequestParam(value = "reason", required = false) String reason) {
        AppointmentResponse r = appointmentService.rejectAppointment(id, reason);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment rejected", r));
    }

    @PutMapping("/{id}/assign-doctor")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER','DENTIST','NURSE','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> assignDoctor(@PathVariable Long id,
            @RequestParam("name") String doctorName) {
        AppointmentResponse r = appointmentService.assignDoctor(id, doctorName);
        return ResponseEntity.ok(new ApiResponse(true, "Doctor assigned", r));
    }

    // Dentist views assigned appointments (by name - legacy)
    @GetMapping("/for-doctor")
    @PreAuthorize("hasAnyRole('DENTIST')")
    public ResponseEntity<ApiResponse> forDoctor(@RequestParam("name") String doctorName) {
        List<AppointmentResponse> list = appointmentService.getAppointmentsForDoctor(doctorName);
        return ResponseEntity.ok(new ApiResponse(true, "Assigned appointments fetched", list));
    }

    // Dentist views assigned appointments (by ID - new)
    @GetMapping("/for-dentist")
    @PreAuthorize("hasAnyRole('DENTIST')")
    public ResponseEntity<ApiResponse> forDentist(@RequestParam("dentistId") String dentistId) {
        List<AppointmentResponse> list = appointmentService.getAppointmentsForDentist(dentistId);
        return ResponseEntity.ok(new ApiResponse(true, "Assigned appointments fetched", list));
    }

    // Dentist fetches a specific assigned appointment by ID, authorized by dentistId
    @GetMapping("/{id}/for-dentist")
    @PreAuthorize("hasAnyRole('DENTIST')")
    public ResponseEntity<ApiResponse> getAppointmentForDentist(@PathVariable Long id,
            @RequestParam("dentistId") String dentistId) {
        List<AppointmentResponse> list = appointmentService.getAppointmentsForDentist(dentistId);
        AppointmentResponse match = list.stream().filter(a -> a.getId().equals(id)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Appointment not found or not assigned to you"));
        return ResponseEntity.ok(new ApiResponse(true, "Appointment fetched", match));
    }

    // Assign dentist to appointment
    @PutMapping("/{id}/assign-dentist")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER','DENTIST','NURSE','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> assignDentist(@PathVariable Long id,
            @RequestParam("dentistId") String dentistId, @RequestParam("name") String doctorName) {
        AppointmentResponse r = appointmentService.assignDentist(id, dentistId, doctorName);
        return ResponseEntity.ok(new ApiResponse(true, "Dentist assigned", r));
    }

    // Update dentist assignment (for receptionist to change dentist)
    @PutMapping("/{id}/update-dentist")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> updateDentistAssignment(@PathVariable Long id,
            @RequestParam("dentistId") String newDentistId,
            @RequestParam(value = "name", required = false) String newDoctorName) {
        AppointmentResponse r =
                appointmentService.updateDentistAssignment(id, newDentistId, newDoctorName);
        return ResponseEntity.ok(new ApiResponse(true, "Dentist assignment updated", r));
    }

    // Get pending appointments for receptionist
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getPendingAppointments() {
        List<AppointmentResponse> list = appointmentService.getPendingAppointments();
        return ResponseEntity.ok(new ApiResponse(true, "Pending appointments fetched", list));
    }

    // Confirm appointment (for receptionist to confirm time and dentist)
    @PutMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('RECEPTIONIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> confirmAppointment(@PathVariable Long id,
            @RequestParam("dentistId") String dentistId) {
        AppointmentResponse r = appointmentService.confirmAppointment(id, dentistId);
        return ResponseEntity.ok(new ApiResponse(true, "Appointment confirmed", r));
    }

    // Get comprehensive appointment report with all data (dentist notes, nurse vitals, files, bills)
    @GetMapping("/{id}/report")
    @PreAuthorize("hasAnyRole('DENTIST','NURSE','CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getAppointmentReport(@PathVariable Long id) {
        try {
            com.dentassist.dto.response.AppointmentReportResponse report = 
                    appointmentService.getAppointmentReport(id);
            return ResponseEntity.ok(new ApiResponse(true, "Appointment report fetched successfully", report));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error fetching appointment report: " + e.getMessage(), null));
        }
    }

    // Get all appointment reports for clinic manager
    @GetMapping("/reports/all")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getAllAppointmentReports() {
        try {
            List<com.dentassist.dto.response.AppointmentReportResponse> reports = 
                    appointmentService.getAllAppointmentReports();
            return ResponseEntity.ok(new ApiResponse(true, "All appointment reports fetched successfully", reports));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error fetching appointment reports: " + e.getMessage(), null));
        }
    }

    // Get appointment reports by status
    @GetMapping("/reports/status/{status}")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getAppointmentReportsByStatus(
            @PathVariable String status) {
        try {
            com.dentassist.enums.AppointmentStatus appointmentStatus = 
                    com.dentassist.enums.AppointmentStatus.valueOf(status.toUpperCase());
            List<com.dentassist.dto.response.AppointmentReportResponse> reports = 
                    appointmentService.getAppointmentReportsByStatus(appointmentStatus);
            return ResponseEntity.ok(new ApiResponse(true, 
                    "Appointment reports for status " + status + " fetched successfully", reports));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Invalid status: " + status, null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error fetching appointment reports: " + e.getMessage(), null));
        }
    }

    private Patient getPatient(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String email = principal.getUsername();
        return patientRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
    }
}


