package com.dentassist.service.impl;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.dentassist.dto.request.PatientVitalsRequest;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.dto.response.PatientFileResponse;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.entity.AdminUser;
import com.dentassist.entity.Appointment;
import com.dentassist.entity.Patient;
import com.dentassist.entity.PatientFile;
import com.dentassist.entity.PatientVitals;
import com.dentassist.entity.User;
import com.dentassist.repository.AppointmentRepository;
import com.dentassist.repository.PatientFileRepository;
import com.dentassist.repository.PatientRepository;
import com.dentassist.repository.PatientVitalsRepository;
import com.dentassist.repository.UserRepository;
import com.dentassist.service.PatientManagementService;

@Service
@Transactional
public class PatientManagementServiceImpl implements PatientManagementService {

    @Autowired
    private AppointmentRepository appointmentRepository;
    
    @Autowired
    private PatientFileRepository patientFileRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private PatientVitalsRepository patientVitalsRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.dentassist.service.BillService billService;

    @Autowired
    private com.dentassist.service.NotificationService notificationService;

    private final String UPLOAD_DIR = "uploads/patient-files/";

    @Override
    public UserResponse getPatientDetails(String patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        
        return convertToUserResponse(patient);
    }

    @Override
    public List<UserResponse> getDentistPatients(String dentistId) {
        // Get patients who have appointments assigned to this specific dentist
        List<User> patients = appointmentRepository.findDistinctPatientsByAssignedDentistIds(List.of(dentistId));
        List<UserResponse> patientResponses = new ArrayList<>();
        
        for (User user : patients) {
            if (user instanceof Patient) {
                patientResponses.add(convertToUserResponse((Patient) user));
            }
        }
        
        return patientResponses;
    }

    @Override
    public void updatePatientVitals(String patientId, PatientVitalsRequest vitalsRequest) {
        // Verify patient exists
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));

        // If appointmentId is provided, create appointment-specific vitals
        if (vitalsRequest.getAppointmentId() != null) {
            PatientVitals vitals = new PatientVitals();
            vitals.setPatientId(patientId);
            vitals.setBloodPressure(vitalsRequest.getBloodPressure());
            vitals.setHeartRate(vitalsRequest.getHeartRate());
            vitals.setTemperature(vitalsRequest.getTemperature());
            vitals.setWeight(vitalsRequest.getWeight());
            vitals.setHeight(vitalsRequest.getHeight());
            vitals.setNotes(vitalsRequest.getNotes());
            vitals.setAppointmentId(vitalsRequest.getAppointmentId());
            vitals.setNurseId(vitalsRequest.getNurseId());
            vitals.setUpdatedBy(vitalsRequest.getNurseId());
            
            patientVitalsRepository.save(vitals);

            // Mark nurse as completed for this appointment
            Appointment appointment = appointmentRepository.findById(vitalsRequest.getAppointmentId())
                    .orElse(null);
            
            if (appointment != null) {
                appointment.setNurseCompleted(true);
                
                // Check if both dentist and nurse have completed their parts
                if (Boolean.TRUE.equals(appointment.getDentistCompleted()) && 
                    Boolean.TRUE.equals(appointment.getNurseCompleted()) && 
                    !Boolean.TRUE.equals(appointment.getBillGenerated())) {
                    
                    // Both completed - auto-generate bill
                    try {
                        billService.autoGenerateBillForAppointment(vitalsRequest.getAppointmentId());
                        appointment.setBillGenerated(true);
                        
                        if (appointment.getPatient() != null) {
                            notificationService.notifyPatient(appointment.getPatient(), 
                                "Bill Generated",
                                "Your appointment is complete and a bill has been generated. Please review and proceed with payment.",
                                appointment.getId());
                        }
                    } catch (Exception e) {
                        // Log error but don't fail the vitals update
                        System.err.println("Error auto-generating bill: " + e.getMessage());
                    }
                }
                
                appointmentRepository.save(appointment);
            }
        } else {
            // Legacy behavior - update general patient vitals
            PatientVitals vitals = patientVitalsRepository.findByPatientId(patientId)
                    .orElse(new PatientVitals());

            vitals.setPatientId(patientId);
            vitals.setBloodPressure(vitalsRequest.getBloodPressure());
            vitals.setHeartRate(vitalsRequest.getHeartRate());
            vitals.setTemperature(vitalsRequest.getTemperature());
            vitals.setWeight(vitalsRequest.getWeight());
            vitals.setHeight(vitalsRequest.getHeight());
            vitals.setNotes(vitalsRequest.getNotes());
            // Note: updatedBy should be set from the authenticated user context
            
            patientVitalsRepository.save(vitals);
        }
    }

    @Override
    public PatientVitalsRequest getPatientVitals(String patientId) {
        PatientVitals vitals = patientVitalsRepository.findByPatientId(patientId)
                .orElse(new PatientVitals());

        return new PatientVitalsRequest(
                vitals.getBloodPressure(),
                vitals.getHeartRate(),
                vitals.getTemperature(),
                vitals.getWeight(),
                vitals.getHeight(),
                vitals.getNotes()
        );
    }

    @Override
    public PatientVitalsRequest getPatientVitalsByAppointment(Long appointmentId) {
        Optional<PatientVitals> vitalsOpt = patientVitalsRepository.findByAppointmentId(appointmentId);
        
        if (!vitalsOpt.isPresent()) {
            return null; // Return null when no appointment-specific vitals exist
        }
        
        PatientVitals vitals = vitalsOpt.get();
        
        // Check if vitals have any meaningful data
        if (vitals.getBloodPressure() == null && vitals.getHeartRate() == null && 
            vitals.getTemperature() == null && vitals.getWeight() == null && 
            vitals.getHeight() == null && vitals.getNotes() == null) {
            return null; // Return null if vitals exist but have no data
        }

        PatientVitalsRequest request = new PatientVitalsRequest(
                vitals.getBloodPressure(),
                vitals.getHeartRate(),
                vitals.getTemperature(),
                vitals.getWeight(),
                vitals.getHeight(),
                vitals.getNotes()
        );
        request.setAppointmentId(vitals.getAppointmentId());
        request.setNurseId(vitals.getNurseId());
        
        return request;
    }

    @Override
    public List<PatientVitalsRequest> getNurseVitalsForDentist(String dentistId) {
        // Get all appointments for this dentist
        List<Appointment> appointments = appointmentRepository.findByAssignedDentistIdOrderByAppointmentDateAscAppointmentTimeAsc(dentistId);
        
        List<PatientVitalsRequest> nurseVitals = new ArrayList<>();
        
        for (Appointment appointment : appointments) {
            // Get vitals for this appointment if they exist
            PatientVitals vitals = patientVitalsRepository.findByAppointmentId(appointment.getId()).orElse(null);
            if (vitals != null && vitals.getNurseId() != null) {
                PatientVitalsRequest request = new PatientVitalsRequest(
                    vitals.getBloodPressure(),
                    vitals.getHeartRate(),
                    vitals.getTemperature(),
                    vitals.getWeight(),
                    vitals.getHeight(),
                    vitals.getNotes()
                );
                request.setAppointmentId(vitals.getAppointmentId());
                request.setNurseId(vitals.getNurseId());
                
                // Add appointment and patient information
                request.setAppointmentDate(appointment.getAppointmentDate());
                request.setAppointmentTime(appointment.getAppointmentTime());
                if (appointment.getPatient() != null) {
                    request.setPatientName(appointment.getPatient().getFirstName() + " " + appointment.getPatient().getLastName());
                } else {
                    request.setPatientName(appointment.getContactName());
                }
                
                nurseVitals.add(request);
            }
        }
        
        return nurseVitals;
    }

    @Override
    public List<PatientFileResponse> getFilesByAppointment(Long appointmentId) {
        List<PatientFile> files = patientFileRepository.findByAppointmentIdOrderByCreatedAtDesc(appointmentId);
        List<PatientFileResponse> fileResponses = new ArrayList<>();
        
        for (PatientFile file : files) {
            PatientFileResponse response = new PatientFileResponse();
            response.setId(file.getId());
            response.setPatientId(file.getPatient().getId());
            response.setPatientName(file.getPatient().getFirstName() + " " + file.getPatient().getLastName());
            response.setAppointmentId(file.getAppointmentId());
            response.setUploadedBy(file.getUploadedBy());
            
            // Get nurse name from uploadedBy ID
            String nurseName = "Unknown Nurse";
            if (file.getUploadedBy() != null) {
                try {
                    User nurse = userRepository.findById(file.getUploadedBy()).orElse(null);
                    if (nurse != null && nurse instanceof AdminUser) {
                        AdminUser adminNurse = (AdminUser) nurse;
                        nurseName = adminNurse.getFirstName() + " " + adminNurse.getLastName();
                    }
                } catch (Exception e) {
                    // Keep default name if lookup fails
                }
            }
            response.setUploadedByName(nurseName);
            
            response.setFileName(file.getFileName());
            response.setOriginalFilename(file.getOriginalFilename());
            response.setFilePath(file.getFilePath());
            response.setFileSize(file.getFileSize());
            response.setFileType(file.getFileType());
            response.setDescription(file.getDescription());
            response.setCreatedAt(file.getCreatedAt());
            
            fileResponses.add(response);
        }
        
        return fileResponses;
    }

    @Override
    public List<PatientFileResponse> getFilesByPatient(String patientId) {
        List<PatientFile> files = patientFileRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
        List<PatientFileResponse> fileResponses = new ArrayList<>();

        for (PatientFile file : files) {
            PatientFileResponse response = new PatientFileResponse();
            response.setId(file.getId());
            response.setPatientId(file.getPatient().getId());
            response.setPatientName(file.getPatient().getFirstName() + " " + file.getPatient().getLastName());
            response.setAppointmentId(file.getAppointmentId());
            response.setUploadedBy(file.getUploadedBy());
            
            // Get nurse name from uploadedBy ID
            String nurseName = "Unknown Nurse";
            if (file.getUploadedBy() != null) {
                try {
                    User nurse = userRepository.findById(file.getUploadedBy()).orElse(null);
                    if (nurse != null && nurse instanceof AdminUser) {
                        AdminUser adminNurse = (AdminUser) nurse;
                        nurseName = adminNurse.getFirstName() + " " + adminNurse.getLastName();
                    }
                } catch (Exception e) {
                    // Keep default name if lookup fails
                }
            }
            response.setUploadedByName(nurseName);
            
            response.setFileName(file.getFileName());
            response.setOriginalFilename(file.getOriginalFilename());
            response.setFilePath(file.getFilePath());
            response.setFileSize(file.getFileSize());
            response.setFileType(file.getFileType());
            response.setDescription(file.getDescription());
            response.setCreatedAt(file.getCreatedAt());
            
            fileResponses.add(response);
        }

        return fileResponses;
    }

    @Override
    public List<AppointmentResponse> getNurseAppointments(String nurseId) {
        // Get all appointments for dentists assigned to this nurse
        List<Appointment> appointments = appointmentRepository.findByAssignedDentistIdIn(
            appointmentRepository.findDentistIdsByNurseId(nurseId)
        );
        
        List<AppointmentResponse> appointmentResponses = new ArrayList<>();
        
        for (Appointment appointment : appointments) {
            AppointmentResponse response = new AppointmentResponse();
            response.setId(appointment.getId());
            response.setPatientId(appointment.getPatient() != null ? appointment.getPatient().getId() : null);
            response.setPatientFirstName(appointment.getPatient() != null ? appointment.getPatient().getFirstName() : appointment.getContactName());
            response.setPatientLastName(appointment.getPatient() != null ? appointment.getPatient().getLastName() : "");
            response.setPatientEmail(appointment.getPatient() != null ? appointment.getPatient().getEmail() : appointment.getContactEmail());
            response.setPatientPhoneNumber(appointment.getPatient() != null ? appointment.getPatient().getPhoneNumber() : appointment.getContactPhone());
            response.setAssignedDentistId(appointment.getAssignedDentistId());
            response.setServiceType(appointment.getServiceType());
            response.setAppointmentDate(appointment.getAppointmentDate());
            response.setAppointmentTime(appointment.getAppointmentTime());
            response.setReasonForVisit(appointment.getReasonForVisit());
            response.setStatus(appointment.getStatus());
            
            appointmentResponses.add(response);
        }
        
        return appointmentResponses;
    }

    @Override
    public List<AppointmentResponse> getPatientAppointments(String patientId) {
        // Get all appointments for this patient
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        
        List<Appointment> appointments = appointmentRepository
                .findByPatientOrderByAppointmentDateDescAppointmentTimeDesc(patient);
        
        List<AppointmentResponse> appointmentResponses = new ArrayList<>();
        
        for (Appointment appointment : appointments) {
            AppointmentResponse response = new AppointmentResponse();
            response.setId(appointment.getId());
            response.setPatientId(appointment.getPatient() != null ? appointment.getPatient().getId() : null);
            response.setPatientFirstName(appointment.getPatient() != null ? appointment.getPatient().getFirstName() : appointment.getContactName());
            response.setPatientLastName(appointment.getPatient() != null ? appointment.getPatient().getLastName() : "");
            response.setPatientEmail(appointment.getPatient() != null ? appointment.getPatient().getEmail() : appointment.getContactEmail());
            response.setPatientPhoneNumber(appointment.getPatient() != null ? appointment.getPatient().getPhoneNumber() : appointment.getContactPhone());
            response.setAssignedDentistId(appointment.getAssignedDentistId());
            response.setServiceType(appointment.getServiceType());
            response.setAppointmentDate(appointment.getAppointmentDate());
            response.setAppointmentTime(appointment.getAppointmentTime());
            response.setReasonForVisit(appointment.getReasonForVisit());
            response.setStatus(appointment.getStatus());
            response.setDentistCompleted(appointment.getDentistCompleted());
            response.setNurseCompleted(appointment.getNurseCompleted());
            response.setBillGenerated(appointment.getBillGenerated());
            
            appointmentResponses.add(response);
        }
        
        return appointmentResponses;
    }

    @Override
    public String uploadPatientFile(String patientId, MultipartFile file, String uploadedBy) {
        return uploadPatientFile(patientId, file, uploadedBy, null);
    }

    public String uploadPatientFile(String patientId, MultipartFile file, String uploadedBy, Long appointmentId) {
        // Verify patient exists
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));

        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        try {
            // If no appointment is specified, auto-link to the patient's latest appointment
            if (appointmentId == null) {
                List<Appointment> patientAppointments = appointmentRepository
                        .findByPatientOrderByAppointmentDateDescAppointmentTimeDesc(patient);
                if (patientAppointments != null && !patientAppointments.isEmpty()) {
                    appointmentId = patientAppointments.get(0).getId();
                }
            }

            // Create upload directory if it doesn't exist (resolve absolute path for reliability)
            Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath();
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique filename
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String uniqueFilename = patientId + "_" + UUID.randomUUID().toString() + fileExtension;
            
            // Save file
            Path filePath = uploadPath.resolve(uniqueFilename).toAbsolutePath();
            Files.copy(file.getInputStream(), filePath);

            // Save file metadata to database
            PatientFile patientFile = new PatientFile();
            patientFile.setPatient(patient);
            patientFile.setAppointmentId(appointmentId);
            patientFile.setUploadedBy(uploadedBy);
            patientFile.setFileName(uniqueFilename);
            patientFile.setOriginalFilename(originalFilename);
            // Store absolute path to avoid issues with varying working directories
            patientFile.setFilePath(filePath.toString());
            patientFile.setFileSize(file.getSize());
            patientFile.setFileType(file.getContentType());
            patientFile.setDescription("Uploaded by nurse");
            
            patientFileRepository.save(patientFile);

            return filePath.toString();

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file: " + e.getMessage());
        }
    }

    private UserResponse convertToUserResponse(Patient patient) {
        UserResponse response = new UserResponse();
        response.setId(patient.getId());
        response.setEmail(patient.getEmail());
        response.setFirstName(patient.getFirstName());
        response.setLastName(patient.getLastName());
        response.setPhoneNumber(patient.getPhoneNumber());
        response.setDateOfBirth(patient.getDateOfBirth());
        response.setRole(patient.getRole());
        response.setIsActive(patient.getIsActive());
        response.setCreatedAt(patient.getCreatedAt());
        return response;
    }

    @Override
    public Resource getFileAsResource(Long fileId) {
        try {
            PatientFile file = patientFileRepository.findById(fileId)
                    .orElseThrow(() -> new IllegalArgumentException("File not found"));
            
            Path filePath;
            // Handle both relative and absolute paths
            if (file.getFilePath().startsWith("/")) {
                // Absolute path
                filePath = Paths.get(file.getFilePath());
            } else {
                // Relative path - resolve against known uploads directory first, then CWD as fallback
                Path uploadsRoot = Paths.get(UPLOAD_DIR).toAbsolutePath();
                Path candidate = uploadsRoot.resolve(file.getFilePath()).normalize();
                if (Files.exists(candidate)) {
                    filePath = candidate;
                } else {
                    String backendDir = System.getProperty("user.dir");
                    filePath = Paths.get(backendDir, file.getFilePath()).toAbsolutePath();
                }
            }
            
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists()) {
                return resource;
            } else {
                throw new IllegalArgumentException("File not found on disk at: " + filePath.toString());
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to load file: " + e.getMessage());
        }
    }
}