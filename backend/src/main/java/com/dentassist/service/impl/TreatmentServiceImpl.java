package com.dentassist.service.impl;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.dentassist.dto.request.TreatmentRecordRequest;
import com.dentassist.dto.response.TreatmentRecordResponse;
import com.dentassist.entity.Appointment;
import com.dentassist.entity.Patient;
import com.dentassist.entity.TreatmentRecord;
import com.dentassist.entity.User;
import com.dentassist.entity.AdminUser;
import com.dentassist.enums.AppointmentStatus;
import com.dentassist.repository.AppointmentRepository;
import com.dentassist.repository.DentistNurseAssignmentRepository;
import com.dentassist.repository.TreatmentRecordRepository;
import com.dentassist.repository.UserRepository;
import com.dentassist.service.NotificationService;
import com.dentassist.service.TreatmentService;

@Service
@Transactional
public class TreatmentServiceImpl implements TreatmentService {

    @Autowired
    private TreatmentRecordRepository treatmentRecordRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DentistNurseAssignmentRepository assignmentRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private com.dentassist.service.BillService billService;

    @Override
    public TreatmentRecordResponse addOrUpdateTreatment(Long appointmentId, String dentistName,
            Patient patient, String notes, String prescriptions, String scansSummary,
            boolean confirm) {
        Appointment appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        // Check if the dentist is assigned to this appointment
        // We need to check both assignedDoctor (name) and assignedDentistId (ID)
        boolean isAssigned = false;

        // Check by assigned dentist ID first (most reliable)
        if (appt.getAssignedDentistId() != null && dentistName != null
                && dentistName.contains(appt.getAssignedDentistId())) {
            isAssigned = true;
        }

        // Check by assigned dentist ID exact match
        if (appt.getAssignedDentistId() != null && dentistName != null
                && appt.getAssignedDentistId().equals(dentistName)) {
            isAssigned = true;
        }

        // Check by assigned doctor name (handle variations like "Dr." prefix)
        if (appt.getAssignedDoctor() != null && dentistName != null) {
            String assignedDoctor = appt.getAssignedDoctor().trim();
            String requestedDentist = dentistName.trim();

            // Exact match
            if (assignedDoctor.equals(requestedDentist)) {
                isAssigned = true;
            }

            // Check if assigned doctor contains the requested dentist name (removes "Dr." prefix)
            if (assignedDoctor.toLowerCase().contains(requestedDentist.toLowerCase())
                    || requestedDentist.toLowerCase().contains(assignedDoctor.toLowerCase())) {
                isAssigned = true;
            }

            // Check if names match when removing common prefixes
            String assignedWithoutPrefix = assignedDoctor.replaceAll("(?i)^dr\\.?\\s*", "").trim();
            String requestedWithoutPrefix =
                    requestedDentist.replaceAll("(?i)^dr\\.?\\s*", "").trim();

            if (assignedWithoutPrefix.equalsIgnoreCase(requestedWithoutPrefix)) {
                isAssigned = true;
            }
        }

        if (!isAssigned) {
            throw new IllegalArgumentException(
                    "Not assigned to this dentist. Assigned: " + appt.getAssignedDoctor() + " (ID: "
                            + appt.getAssignedDentistId() + "), " + "Requested: " + dentistName);
        }

        // Get patient from appointment if not provided
        Patient patientToUse = patient;
        if (patientToUse == null) {
            patientToUse = appt.getPatient();
        }

        // Find dentist user by name or ID
        User dentist = findDentistByNameOrId(dentistName);

        TreatmentRecord tr = new TreatmentRecord();
        tr.setPatient(patientToUse);
        tr.setDentistId(dentist != null ? dentist.getId() : null);
        tr.setDentistName(dentistName);
        tr.setAppointmentId(appointmentId.toString());
        tr.setTreatmentDate(LocalDate.now());
        tr.setTreatmentTime(LocalTime.now());
        tr.setTreatmentNotes(notes);
        tr.setPrescriptions(prescriptions);
        tr.setScansSummary(scansSummary);
        tr.setConfirmed(confirm);
        TreatmentRecord saved = treatmentRecordRepository.save(tr);

        // Update appointment status to IN_PROGRESS when treatment notes are added
        if (notes != null && !notes.trim().isEmpty()) {
            appt.setStatus(AppointmentStatus.IN_PROGRESS);
            appointmentRepository.save(appt);
            if (appt.getPatient() != null) {
                notificationService.notifyPatient(appt.getPatient(), "Treatment In Progress",
                        "Your dentist has added treatment notes and your appointment is now in progress.",
                        appt.getId());
            }
        }

        // If confirm is true, mark dentist as completed
        if (confirm) {
            appt.setDentistCompleted(true);
            appt.setStatus(AppointmentStatus.COMPLETED);
            
            // Check if both dentist and nurse have completed their parts
            if (Boolean.TRUE.equals(appt.getDentistCompleted()) && 
                Boolean.TRUE.equals(appt.getNurseCompleted()) && 
                !Boolean.TRUE.equals(appt.getBillGenerated())) {
                
                // Both completed - auto-generate bill
                try {
                    billService.autoGenerateBillForAppointment(appointmentId);
                    appt.setBillGenerated(true);
                    
                    if (appt.getPatient() != null) {
                        notificationService.notifyPatient(appt.getPatient(), 
                            "Bill Generated",
                            "Your appointment is complete and a bill has been generated. Please review and proceed with payment.",
                            appt.getId());
                    }
                } catch (Exception e) {
                    // Log error but don't fail the treatment confirmation
                    System.err.println("Error auto-generating bill: " + e.getMessage());
                }
            }
            
            appointmentRepository.save(appt);
            
            if (appt.getPatient() != null) {
                notificationService.notifyPatient(appt.getPatient(), "Treatment Completed",
                        "Your dentist has completed your treatment and confirmed your visit.",
                        appt.getId());
            }
        }

        return toResponse(saved);
    }

    @Override
    public List<TreatmentRecordResponse> listForPatient(Patient patient) {
        return treatmentRecordRepository.findByPatientOrderByCreatedAtDesc(patient).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<TreatmentRecordResponse> listForAppointment(String appointmentId) {
        List<TreatmentRecord> treatments = treatmentRecordRepository.findByAppointmentIdOrderByCreatedAtDesc(appointmentId);
        return treatments.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private TreatmentRecordResponse toResponse(TreatmentRecord t) {
        TreatmentRecordResponse r = new TreatmentRecordResponse();
        r.setId(t.getId());
        
        // Patient information
        if (t.getPatient() != null) {
            r.setPatientId(t.getPatient().getId());
            r.setPatientName(t.getPatient().getFirstName() + " " + t.getPatient().getLastName());
        }
        
        // Dentist information
        r.setDentistId(t.getDentistId());
        
        // If dentist name is stored, use it; otherwise look up by ID
        String dentistDisplayName = t.getDentistName();
        if (t.getDentistId() != null && (dentistDisplayName == null || dentistDisplayName.equals(t.getDentistId()))) {
            // Look up dentist name by ID
            User dentist = userRepository.findById(t.getDentistId()).orElse(null);
            if (dentist != null) {
                if (dentist instanceof Patient) {
                    Patient dentistPatient = (Patient) dentist;
                    dentistDisplayName = dentistPatient.getFirstName() + " " + dentistPatient.getLastName();
                } else if (dentist instanceof AdminUser) {
                    AdminUser dentistAdmin = (AdminUser) dentist;
                    dentistDisplayName = "Dr. " + dentistAdmin.getFirstName() + " " + dentistAdmin.getLastName();
                } else {
                    dentistDisplayName = "Dr. " + dentist.getEmail().split("@")[0];
                }
            }
        }
        r.setDentistName(dentistDisplayName != null ? dentistDisplayName : "Unknown Dentist");
        
        r.setAppointmentId(t.getAppointmentId());
        
        // Fetch appointment details if appointmentId exists
        if (t.getAppointmentId() != null && !t.getAppointmentId().isEmpty()) {
            try {
                Long appointmentId = Long.parseLong(t.getAppointmentId());
                Appointment appointment = appointmentRepository.findById(appointmentId).orElse(null);
                if (appointment != null) {
                    r.setAppointmentType(appointment.getServiceType());
                    r.setAppointmentReason(appointment.getReasonForVisit());
                    r.setAppointmentDate(appointment.getAppointmentDate());
                    r.setAppointmentTime(appointment.getAppointmentTime());
                }
            } catch (NumberFormatException e) {
                // If appointmentId is not a valid number, leave appointment fields null
            }
        }
        
        r.setTreatmentDate(t.getTreatmentDate());
        r.setTreatmentTime(t.getTreatmentTime());
        r.setTreatmentNotes(t.getTreatmentNotes());
        r.setPrescriptions(t.getPrescriptions());
        r.setScansSummary(t.getScansSummary());
        r.setConfirmed(t.getConfirmed() != null ? t.getConfirmed() : false);
        r.setCreatedAt(t.getCreatedAt());
        
        return r;
    }

    private String createFormattedNotes(String notes, String prescriptions, String scansSummary) {
        StringBuilder formattedNotes = new StringBuilder();

        if (notes != null && !notes.trim().isEmpty()) {
            formattedNotes.append("TREATMENT NOTES:\n").append(notes);
        }

        if (prescriptions != null && !prescriptions.trim().isEmpty()) {
            if (formattedNotes.length() > 0)
                formattedNotes.append("\n\n");
            formattedNotes.append("PRESCRIPTIONS:\n").append(prescriptions);
        }

        if (scansSummary != null && !scansSummary.trim().isEmpty()) {
            if (formattedNotes.length() > 0)
                formattedNotes.append("\n\n");
            formattedNotes.append("SCANS SUMMARY:\n").append(scansSummary);
        }

        return formattedNotes.toString();
    }

    private String extractPrescriptions(String notes) {
        if (notes == null)
            return "";
        String[] lines = notes.split("\n");
        StringBuilder prescriptions = new StringBuilder();
        boolean inPrescriptions = false;

        for (String line : lines) {
            if (line.trim().equals("PRESCRIPTIONS:")) {
                inPrescriptions = true;
                continue;
            }
            if (inPrescriptions) {
                if (line.trim().equals("SCANS SUMMARY:")) {
                    break;
                }
                if (prescriptions.length() > 0)
                    prescriptions.append("\n");
                prescriptions.append(line);
            }
        }

        return prescriptions.toString().trim();
    }

    private String extractScansSummary(String notes) {
        if (notes == null)
            return "";
        String[] lines = notes.split("\n");
        StringBuilder scansSummary = new StringBuilder();
        boolean inScansSummary = false;

        for (String line : lines) {
            if (line.trim().equals("SCANS SUMMARY:")) {
                inScansSummary = true;
                continue;
            }
            if (inScansSummary) {
                if (scansSummary.length() > 0)
                    scansSummary.append("\n");
                scansSummary.append(line);
            }
        }

        return scansSummary.toString().trim();
    }

    // New method using TreatmentRecordRequest
    public TreatmentRecordResponse createTreatmentRecord(TreatmentRecordRequest request) {
        // Find patient
        Patient patient = userRepository.findById(request.getPatientId())
                .filter(user -> user instanceof Patient)
                .map(user -> (Patient) user)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found with ID: " + request.getPatientId()));

        // Find dentist (optional)
        User dentist = null;
        String dentistName = "Unknown Dentist";
        if (request.getDentistId() != null) {
            dentist = userRepository.findById(request.getDentistId())
                    .orElseThrow(() -> new IllegalArgumentException("Dentist not found with ID: " + request.getDentistId()));
            
            // Get dentist name
            if (dentist instanceof Patient) {
                Patient dentistPatient = (Patient) dentist;
                dentistName = dentistPatient.getFirstName() + " " + dentistPatient.getLastName();
            } else if (dentist instanceof AdminUser) {
                AdminUser dentistAdmin = (AdminUser) dentist;
                dentistName = "Dr. " + dentistAdmin.getFirstName() + " " + dentistAdmin.getLastName();
            } else {
                dentistName = "Dr. " + dentist.getEmail().split("@")[0];
            }
        }

        TreatmentRecord tr = new TreatmentRecord();
        tr.setPatient(patient);
        tr.setDentistId(dentist != null ? dentist.getId() : null);
        tr.setDentistName(dentistName);
        tr.setAppointmentId(request.getAppointmentId());
        tr.setTreatmentDate(request.getTreatmentDate() != null ? request.getTreatmentDate() : LocalDate.now());
        tr.setTreatmentTime(request.getTreatmentTime() != null ? request.getTreatmentTime() : LocalTime.now());
        tr.setTreatmentNotes(request.getTreatmentNotes());
        tr.setPrescriptions(request.getPrescriptions());
        tr.setScansSummary(request.getScansSummary());
        tr.setConfirmed(request.getConfirmed() != null ? request.getConfirmed() : false);

        TreatmentRecord saved = treatmentRecordRepository.save(tr);
        return toResponse(saved);
    }

    private User findDentistByNameOrId(String dentistName) {
        if (dentistName == null) {
            return null;
        }

        // First try to find by user ID
        return userRepository.findById(dentistName)
                .orElseGet(() -> {
                    // If not found by ID, try to find by name
                    List<User> users = userRepository.findAll();
                    return users.stream()
                            .filter(user -> {
                                if (user instanceof Patient) {
                                    Patient p = (Patient) user;
                                    String fullName = p.getFirstName() + " " + p.getLastName();
                                    return fullName.toLowerCase().contains(dentistName.toLowerCase()) ||
                                           dentistName.toLowerCase().contains(fullName.toLowerCase());
                                } else if (user instanceof AdminUser) {
                                    AdminUser a = (AdminUser) user;
                                    String fullName = a.getFirstName() + " " + a.getLastName();
                                    return fullName.toLowerCase().contains(dentistName.toLowerCase()) ||
                                           dentistName.toLowerCase().contains(fullName.toLowerCase());
                                }
                                // For other user types, use email as fallback
                                return user.getEmail().toLowerCase().contains(dentistName.toLowerCase());
                            })
                            .findFirst()
                            .orElse(null);
                });
    }

    @Override
    public List<TreatmentRecordResponse> getTreatmentsByPatientForNurse(String patientId, String nurseId) {
        // Check if nurse has access to this patient through assigned dentists
        User nurse = userRepository.findById(nurseId)
                .orElseThrow(() -> new IllegalArgumentException("Nurse not found"));
        
        // Get all dentists assigned to this nurse
        List<User> assignedDentists = assignmentRepository.findDentistsByNurse(nurse);
        
        // Get all treatments for this patient
        Patient patient = (Patient) userRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        
        List<TreatmentRecord> allTreatments = treatmentRecordRepository.findByPatientOrderByCreatedAtDesc(patient);
        
        // Filter treatments: nurse can see treatments from assigned dentists + all other treatments
        return allTreatments.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TreatmentRecordResponse> getTreatmentsByPatientForDentist(String patientId, String dentistId) {
        // Dentists can see all treatment records for any patient
        Patient patient = (Patient) userRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        
        List<TreatmentRecord> treatments = treatmentRecordRepository.findByPatientOrderByCreatedAtDesc(patient);
        
        return treatments.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TreatmentRecordResponse> getAllTreatmentsAccessibleToNurse(String nurseId) {
        User nurse = userRepository.findById(nurseId)
                .orElseThrow(() -> new IllegalArgumentException("Nurse not found"));
        
        // Get all dentists assigned to this nurse
        List<User> assignedDentists = assignmentRepository.findDentistsByNurse(nurse);
        
        if (assignedDentists.isEmpty()) {
            return List.of(); // No access if no dentists assigned
        }
        
        // Get all treatment records from assigned dentists
        List<String> dentistIds = assignedDentists.stream()
                .map(User::getId)
                .collect(Collectors.toList());
        
        List<TreatmentRecord> treatments = treatmentRecordRepository.findByDentistIdInOrderByCreatedAtDesc(dentistIds);
        
        return treatments.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TreatmentRecordResponse> getAllTreatmentsAccessibleToDentist(String dentistId) {
        // Dentists can see all treatment records in the system
        List<TreatmentRecord> treatments = treatmentRecordRepository.findAllByOrderByCreatedAtDesc();
        
        return treatments.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
}


