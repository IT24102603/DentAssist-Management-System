package com.dentassist.service.impl;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.dentassist.dto.request.AppointmentRequest;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.entity.AdminUser;
import com.dentassist.entity.Appointment;
import com.dentassist.entity.Patient;
import com.dentassist.enums.AppointmentStatus;
import com.dentassist.repository.AdminUserRepository;
import com.dentassist.repository.AppointmentRepository;
import com.dentassist.service.AppointmentService;
import com.dentassist.service.NotificationService;

@Service
@Transactional
public class AppointmentServiceImpl implements AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private com.dentassist.service.TreatmentService treatmentService;

    @Autowired
    private com.dentassist.service.PatientManagementService patientManagementService;

    @Autowired
    private com.dentassist.service.BillService billService;

    // patientRepository not used currently; remove if unnecessary

    @Override
    public AppointmentResponse createPublicAppointment(AppointmentRequest request) {
        // Public bookings are allowed without a patient account
        Appointment appointment = new Appointment();
        appointment.setAppointmentDate(request.getPreferredDate());
        appointment.setAppointmentTime(request.getPreferredTime());
        appointment.setServiceType(request.getServiceType());
        appointment.setDoctorPreference(request.getDoctorPreference());
        appointment.setReasonForVisit(request.getReasonForVisit());
        appointment.setEmergencyContact(request.getEmergencyContact());
        appointment.setMedicalHistory(request.getMedicalHistory());
        appointment.setNotes(request.getAdditionalNotes());
        appointment.setContactName(request.getFullName());
        appointment.setContactEmail(request.getEmail());
        appointment.setContactPhone(request.getPhoneNumber());
        appointment.setStatus(AppointmentStatus.PENDING);

        // Leave patient null for public booking

        // Handle dentist selection if provided
        applyDentistSelection(appointment, request);

        Appointment saved = appointmentRepository.save(appointment);
        return toResponse(saved);
    }

    @Override
    public AppointmentResponse createPatientAppointment(Patient patient,
            AppointmentRequest request) {
        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setAppointmentDate(request.getPreferredDate());
        appointment.setAppointmentTime(request.getPreferredTime());
        appointment.setServiceType(request.getServiceType());
        appointment.setDoctorPreference(request.getDoctorPreference());
        appointment.setReasonForVisit(request.getReasonForVisit());
        appointment.setEmergencyContact(request.getEmergencyContact());
        appointment.setMedicalHistory(request.getMedicalHistory());
        appointment.setNotes(request.getAdditionalNotes());
        appointment.setContactName(request.getFullName());
        appointment.setContactEmail(request.getEmail());
        appointment.setContactPhone(request.getPhoneNumber());
        appointment.setStatus(AppointmentStatus.PENDING);

        // Handle dentist selection if provided
        applyDentistSelection(appointment, request);

        Appointment saved = appointmentRepository.save(appointment);
        return toResponse(saved);
    }

    @Override
    public List<AppointmentResponse> getMyAppointments(Patient patient) {
        return appointmentRepository
                .findByPatientOrderByAppointmentDateDescAppointmentTimeDesc(patient).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAll().stream().map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponse> getAppointmentsByDate(LocalDate date) {
        return appointmentRepository.findByAppointmentDateOrderByAppointmentTimeAsc(date).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponse> getAppointmentsForDoctor(String doctorName) {
        return appointmentRepository
                .findByAssignedDoctorOrderByAppointmentDateAscAppointmentTimeAsc(doctorName)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponse> getAppointmentsForDentist(String dentistId) {
        return appointmentRepository
                .findByAssignedDentistIdOrderByAppointmentDateAscAppointmentTimeAsc(dentistId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public AppointmentResponse approveTime(Long id, boolean approved) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        a.setTimeApproved(approved);
        updateStatusPerApprovals(a);
        Appointment saved = appointmentRepository.save(a);
        // Notify patient
        if (saved.getPatient() != null) {
            String title = approved ? "Appointment Time Approved" : "Appointment Time Updated";
            String msg = approved ? "Your appointment time has been approved."
                    : "Your appointment time was changed or requires attention.";
            notificationService.notifyPatient(saved.getPatient(), title, msg, saved.getId());
        }
        return toResponse(saved);
    }

    @Override
    public AppointmentResponse approveDoctor(Long id, boolean approved) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        a.setDoctorApproved(approved);
        if (!approved) {
            a.setAssignedDoctor(null);
        }
        updateStatusPerApprovals(a);
        Appointment saved = appointmentRepository.save(a);
        if (saved.getPatient() != null) {
            String title = approved ? "Doctor Assigned/Approved" : "Doctor Assignment Updated";
            String msg = approved ? "A doctor has been assigned and approved for your appointment."
                    : "Doctor assignment was updated for your appointment.";
            notificationService.notifyPatient(saved.getPatient(), title, msg, saved.getId());
        }
        return toResponse(saved);
    }

    @Override
    public AppointmentResponse assignDoctor(Long id, String doctorName) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        a.setAssignedDoctor(doctorName);
        a.setDoctorApproved(true);
        updateStatusPerApprovals(a);
        Appointment saved = appointmentRepository.save(a);
        if (saved.getPatient() != null) {
            String title = "Doctor Assigned";
            String msg = "A doctor has been assigned to your appointment.";
            notificationService.notifyPatient(saved.getPatient(), title, msg, saved.getId());
        }
        return toResponse(saved);
    }

    @Override
    public AppointmentResponse assignDentist(Long id, String dentistId, String doctorName) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        a.setAssignedDoctor(doctorName);
        a.setAssignedDentistId(dentistId);
        a.setDoctorApproved(true);
        updateStatusPerApprovals(a);
        Appointment saved = appointmentRepository.save(a);
        if (saved.getPatient() != null) {
            String title = "Doctor Assigned";
            String msg = "A doctor has been assigned to your appointment.";
            notificationService.notifyPatient(saved.getPatient(), title, msg, saved.getId());
        }
        return toResponse(saved);
    }

    @Override
    public AppointmentResponse updateMyAppointment(Patient patient, Long id,
            AppointmentRequest request) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (appointment.getPatient() == null
                || !appointment.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("Unauthorized to update this appointment");
        }
        appointment.setAppointmentDate(request.getPreferredDate());
        appointment.setAppointmentTime(request.getPreferredTime());
        appointment.setServiceType(request.getServiceType());
        appointment.setDoctorPreference(request.getDoctorPreference());
        appointment.setReasonForVisit(request.getReasonForVisit());
        appointment.setEmergencyContact(request.getEmergencyContact());
        appointment.setMedicalHistory(request.getMedicalHistory());
        appointment.setNotes(request.getAdditionalNotes());
        appointment.setContactName(request.getFullName());
        appointment.setContactEmail(request.getEmail());
        appointment.setContactPhone(request.getPhoneNumber());
        Appointment saved = appointmentRepository.save(appointment);
        return toResponse(saved);
    }

    @Override
    public void deleteMyAppointment(Patient patient, Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (appointment.getPatient() == null
                || !appointment.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("Unauthorized to delete this appointment");
        }
        appointmentRepository.delete(appointment);
    }

    @Override
    public AppointmentResponse cancelMyAppointment(Patient patient, Long id, String reason) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (a.getPatient() == null || !a.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("Unauthorized to cancel this appointment");
        }
        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalTime now = java.time.LocalTime.now();
        boolean withinOneHour = a.getAppointmentDate().isEqual(today)
                && !a.getAppointmentTime().isAfter(now.plusHours(1));
        if (withinOneHour || a.getAppointmentDate().isBefore(today)) {
            throw new IllegalArgumentException(
                    "Cannot cancel within 1 hour of the appointment time");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        a.setCancelledByPatient(true);
        a.setNotes(reason != null
                ? (a.getNotes() == null ? reason : a.getNotes() + "\nCancel reason: " + reason)
                : a.getNotes());
        Appointment saved = appointmentRepository.save(a);
        // Notify
        notificationService.notifyPatient(patient, "Appointment Cancelled",
                "You cancelled your appointment.", saved.getId());
        return toResponse(saved);
    }

    @Override
    public AppointmentResponse rejectAppointment(Long id, String reason) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        
        // Check if appointment is already rejected or confirmed (one-time action)
        if (a.getStatus() == AppointmentStatus.REJECTED) {
            throw new IllegalArgumentException("Appointment has already been rejected");
        }
        
        if (a.getStatus() == AppointmentStatus.CONFIRMED || a.getStatus() == AppointmentStatus.APPROVED) {
            throw new IllegalArgumentException("Cannot reject a confirmed appointment");
        }
        
        // Prevent rejection if within 2 hours of appointment time (receptionist rule)
        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalTime now = java.time.LocalTime.now();
        boolean withinTwoHours =
                (a.getAppointmentDate().isBefore(today)) || (a.getAppointmentDate().isEqual(today)
                        && !a.getAppointmentTime().isAfter(now.plusHours(2)));
        if (withinTwoHours) {
            throw new IllegalArgumentException(
                    "Cannot reject within 2 hours of the appointment time");
        }
        
        a.setStatus(AppointmentStatus.REJECTED);
        a.setRejectionReason(reason);
        Appointment saved = appointmentRepository.save(a);
        
        if (saved.getPatient() != null) {
            String title = "Appointment Rejected";
            String msg = reason != null && !reason.trim().isEmpty()
                    ? String.format("Your appointment has been rejected. Reason: %s", reason)
                    : "Your appointment has been rejected.";
            notificationService.notifyPatient(saved.getPatient(), title, msg, saved.getId());
        }
        return toResponse(saved);
    }

    private AppointmentResponse toResponse(Appointment a) {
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
        r.setContactName(a.getContactName());
        r.setContactEmail(a.getContactEmail());
        r.setContactPhone(a.getContactPhone());
        r.setTimeApproved(a.getTimeApproved());
        r.setDoctorApproved(a.getDoctorApproved());
        r.setAssignedDoctor(a.getAssignedDoctor());
        r.setAssignedDentistId(a.getAssignedDentistId());
        r.setCancelledByPatient(a.getCancelledByPatient());
        r.setRejectionReason(a.getRejectionReason());
        r.setDentistCompleted(a.getDentistCompleted());
        r.setNurseCompleted(a.getNurseCompleted());
        r.setBillGenerated(a.getBillGenerated());
        if (a.getPatient() != null) {
            r.setPatientId(a.getPatient().getId());
            r.setPatientFirstName(a.getPatient().getFirstName());
            r.setPatientLastName(a.getPatient().getLastName());
            r.setPatientEmail(a.getPatient().getEmail());
            r.setPatientPhoneNumber(a.getPatient().getPhoneNumber());
        }
        return r;
    }

    private void updateStatusPerApprovals(Appointment a) {
        Boolean t = a.getTimeApproved();
        Boolean d = a.getDoctorApproved();
        if (Boolean.TRUE.equals(t) && Boolean.TRUE.equals(d)) {
            a.setStatus(AppointmentStatus.APPROVED);
        } else if (Boolean.FALSE.equals(t) || Boolean.FALSE.equals(d)) {
            a.setStatus(AppointmentStatus.PENDING);
        } else {
            a.setStatus(AppointmentStatus.PENDING);
        }
    }

    @Override
    public AppointmentResponse updateDentistAssignment(Long id, String newDentistId,
            String newDoctorName) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        // Get the new dentist details
        AdminUser newDentist = adminUserRepository.findById(newDentistId)
                .orElseThrow(() -> new IllegalArgumentException("Dentist not found"));

        String previousDoctorName = a.getAssignedDoctor();

        // Update the assignment
        a.setAssignedDentistId(newDentistId);
        a.setAssignedDoctor(newDoctorName != null ? newDoctorName
                : String.format("Dr. %s %s", newDentist.getFirstName(), newDentist.getLastName()));
        a.setDoctorApproved(true);
        a.setTimeApproved(true);
        a.setStatus(AppointmentStatus.APPROVED);

        Appointment saved = appointmentRepository.save(a);

        // Notify patient about dentist change
        if (saved.getPatient() != null) {
            String title = "Dentist Assignment Updated";
            String message = String.format(
                    "Your appointment dentist has been changed from %s to %s. "
                            + "Please contact us if you have any questions.",
                    previousDoctorName != null ? previousDoctorName : "Previous dentist",
                    saved.getAssignedDoctor());
            notificationService.notifyPatient(saved.getPatient(), title, message, saved.getId());
        }

        return toResponse(saved);
    }

    @Override
    public List<AppointmentResponse> getPendingAppointments() {
        return appointmentRepository
                .findByStatusOrderByAppointmentDateAscAppointmentTimeAsc(AppointmentStatus.PENDING)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public AppointmentResponse confirmAppointment(Long id, String dentistId) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        // Verify the dentist is assigned to this appointment
        if (!dentistId.equals(a.getAssignedDentistId())) {
            throw new IllegalArgumentException("Dentist not assigned to this appointment");
        }

        // Check if appointment is already confirmed/approved (one-time action)
        if (a.getStatus() == AppointmentStatus.CONFIRMED || a.getStatus() == AppointmentStatus.APPROVED) {
            throw new IllegalArgumentException("Appointment has already been confirmed");
        }

        // Check for time slot conflicts (prevent double-booking)
        boolean hasConflict = appointmentRepository.hasTimeSlotConflict(
                dentistId, a.getAppointmentDate(), a.getAppointmentTime(), id);
        
        if (hasConflict) {
            throw new IllegalArgumentException(
                "Time slot is already booked for this dentist. Please choose a different time.");
        }

        a.setTimeApproved(true);
        a.setDoctorApproved(true);
        a.setStatus(AppointmentStatus.APPROVED);

        Appointment saved = appointmentRepository.save(a);

        // Notify patient about approval
        if (saved.getPatient() != null) {
            String title = "Appointment Approved";
            String message =
                    String.format("Your appointment with %s has been approved for %s at %s.",
                            saved.getAssignedDoctor(), saved.getAppointmentDate(),
                            saved.getAppointmentTime());
            notificationService.notifyPatient(saved.getPatient(), title, message, saved.getId());
        }

        return toResponse(saved);
    }

    private void applyDentistSelection(Appointment appointment, AppointmentRequest request) {
        if (request == null)
            return;
        if (request.getDentistShortCode() != null
                && !request.getDentistShortCode().trim().isEmpty()) {
            adminUserRepository.findById(request.getDentistShortCode().trim())
                    .ifPresent((AdminUser d) -> {
                        appointment.setAssignedDentistId(d.getId());
                        appointment
                                .setAssignedDoctor(String
                                        .format("Dr. %s %s",
                                                d.getFirstName() != null ? d.getFirstName() : "",
                                                d.getLastName() != null ? d.getLastName() : "")
                                        .trim());
                        appointment.setDoctorApproved(true);
                    });
        } else if (request.getDentistId() != null) {
            adminUserRepository.findById(request.getDentistId()).ifPresent((AdminUser d) -> {
                appointment.setAssignedDentistId(d.getId());
                appointment.setAssignedDoctor(
                        String.format("Dr. %s %s", d.getFirstName() != null ? d.getFirstName() : "",
                                d.getLastName() != null ? d.getLastName() : "").trim());
                appointment.setDoctorApproved(true);
            });
        } else if (request.getDoctorPreference() != null
                && !request.getDoctorPreference().isEmpty()) {
            // Legacy support: try to assign by doctor name string if it matches
            // No-op here since assignedDoctor already stores the name; approvals will be handled
            // later
        }
    }

    @Override
    public com.dentassist.dto.response.AppointmentReportResponse getAppointmentReport(Long appointmentId) {
        // Get appointment
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        com.dentassist.dto.response.AppointmentReportResponse report = 
                new com.dentassist.dto.response.AppointmentReportResponse();

        // Basic appointment information
        report.setAppointmentId(appointment.getId());
        report.setAppointmentDate(appointment.getAppointmentDate());
        report.setAppointmentTime(appointment.getAppointmentTime());
        report.setStatus(appointment.getStatus());
        report.setServiceType(appointment.getServiceType());
        report.setReasonForVisit(appointment.getReasonForVisit());

        // Patient information
        if (appointment.getPatient() != null) {
            report.setPatientId(appointment.getPatient().getId());
            report.setPatientName(appointment.getPatient().getFirstName() + " " + 
                    appointment.getPatient().getLastName());
            report.setPatientEmail(appointment.getPatient().getEmail());
            report.setPatientPhone(appointment.getPatient().getPhoneNumber());
        }

        // Assigned staff
        report.setAssignedDentist(appointment.getAssignedDoctor());
        report.setAssignedDentistId(appointment.getAssignedDentistId());

        // Completion status
        report.setDentistCompleted(appointment.getDentistCompleted());
        report.setNurseCompleted(appointment.getNurseCompleted());
        report.setBillGenerated(appointment.getBillGenerated());

        // Get treatment records (dentist notes)
        try {
            report.setTreatments(treatmentService.listForAppointment(String.valueOf(appointmentId)));
        } catch (Exception e) {
            System.err.println("Error fetching treatments: " + e.getMessage());
            report.setTreatments(java.util.Collections.emptyList());
        }

        // Get nurse vitals
        try {
            report.setVitals(patientManagementService.getPatientVitalsByAppointment(appointmentId));
        } catch (Exception e) {
            System.err.println("Error fetching vitals: " + e.getMessage());
            report.setVitals(null);
        }

        // Get patient files
        try {
            report.setFiles(patientManagementService.getFilesByAppointment(appointmentId));
        } catch (Exception e) {
            System.err.println("Error fetching files: " + e.getMessage());
            report.setFiles(java.util.Collections.emptyList());
        }

        // Get bills
        try {
            report.setBills(billService.getBillsByAppointmentId(appointmentId));
        } catch (Exception e) {
            System.err.println("Error fetching bills: " + e.getMessage());
            report.setBills(java.util.Collections.emptyList());
        }

        return report;
    }

    @Override
    public List<com.dentassist.dto.response.AppointmentReportResponse> getAllAppointmentReports() {
        List<Appointment> appointments = appointmentRepository.findAll();
        return appointments.stream()
                .map(appointment -> getAppointmentReport(appointment.getId()))
                .collect(Collectors.toList());
    }

    @Override
    public List<com.dentassist.dto.response.AppointmentReportResponse> getAppointmentReportsByStatus(
            AppointmentStatus status) {
        List<Appointment> appointments = appointmentRepository
                .findByStatusOrderByAppointmentDateAscAppointmentTimeAsc(status);
        return appointments.stream()
                .map(appointment -> getAppointmentReport(appointment.getId()))
                .collect(Collectors.toList());
    }
}


