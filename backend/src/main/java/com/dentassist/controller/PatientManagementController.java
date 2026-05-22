package com.dentassist.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import com.dentassist.dto.request.PatientVitalsRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.dto.response.PatientFileResponse;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.service.PatientManagementService;

@RestController
@RequestMapping("/api/patient-management")
@CrossOrigin(origins = "http://localhost:3000")
public class PatientManagementController {

    @Autowired
    private PatientManagementService patientManagementService;

    @GetMapping("/patient/{patientId}")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getPatientDetails(@PathVariable String patientId) {
        try {
            UserResponse patient = patientManagementService.getPatientDetails(patientId);
            return ResponseEntity.ok(new ApiResponse(true, "Patient details retrieved successfully", patient));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving patient details: " + e.getMessage(), null));
        }
    }

    @GetMapping("/dentist/{dentistId}/patients")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getDentistPatients(@PathVariable String dentistId) {
        try {
            List<UserResponse> patients = patientManagementService.getDentistPatients(dentistId);
            return ResponseEntity.ok(new ApiResponse(true, "Dentist patients retrieved successfully", patients));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving dentist patients: " + e.getMessage(), null));
        }
    }

    @PostMapping("/patient/{patientId}/vitals")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<ApiResponse> updatePatientVitals(
            @PathVariable String patientId,
            @RequestBody PatientVitalsRequest vitalsRequest) {
        try {
            patientManagementService.updatePatientVitals(patientId, vitalsRequest);
            return ResponseEntity.ok(new ApiResponse(true, "Patient vitals updated successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error updating patient vitals: " + e.getMessage(), null));
        }
    }

    @GetMapping("/patient/{patientId}/vitals")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getPatientVitals(@PathVariable String patientId) {
        try {
            PatientVitalsRequest vitals = patientManagementService.getPatientVitals(patientId);
            return ResponseEntity.ok(new ApiResponse(true, "Patient vitals retrieved successfully", vitals));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving patient vitals: " + e.getMessage(), null));
        }
    }

    @GetMapping("/appointment/{appointmentId}/vitals")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getAppointmentVitals(@PathVariable Long appointmentId) {
        try {
            PatientVitalsRequest vitals = patientManagementService.getPatientVitalsByAppointment(appointmentId);
            if (vitals == null) {
                return ResponseEntity.ok(new ApiResponse(false, "No appointment vitals found", null));
            }
            return ResponseEntity.ok(new ApiResponse(true, "Appointment vitals retrieved successfully", vitals));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving appointment vitals: " + e.getMessage(), null));
        }
    }

    // Temporary test endpoint for verification
    @GetMapping("/test-vitals/{appointmentId}")
    public ResponseEntity<ApiResponse> getTestVitals(@PathVariable Long appointmentId) {
        try {
            PatientVitalsRequest vitals = patientManagementService.getPatientVitalsByAppointment(appointmentId);
            return ResponseEntity.ok(new ApiResponse(true, "Test vitals retrieved successfully", vitals));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving test vitals: " + e.getMessage(), null));
        }
    }


    @GetMapping("/dentist/{dentistId}/nurse-vitals")
    @PreAuthorize("hasAnyRole('DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getNurseVitalsForDentist(@PathVariable String dentistId) {
        try {
            List<PatientVitalsRequest> vitals = patientManagementService.getNurseVitalsForDentist(dentistId);
            return ResponseEntity.ok(new ApiResponse(true, "Nurse vitals retrieved successfully", vitals));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving nurse vitals: " + e.getMessage(), null));
        }
    }

    @GetMapping("/appointment/{appointmentId}/files")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getAppointmentFiles(@PathVariable Long appointmentId) {
        try {
            List<PatientFileResponse> files = patientManagementService.getFilesByAppointment(appointmentId);
            return ResponseEntity.ok(new ApiResponse(true, "Appointment files retrieved successfully", files));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving appointment files: " + e.getMessage(), null));
        }
    }

    // duplicate removed below

    @GetMapping("/patient/{patientId}/files")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getPatientFiles(@PathVariable String patientId) {
        try {
            List<PatientFileResponse> files = patientManagementService.getFilesByPatient(patientId);
            return ResponseEntity.ok(new ApiResponse(true, "Patient files retrieved successfully", files));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving patient files: " + e.getMessage(), null));
        }
    }


    @GetMapping("/nurse/{nurseId}/appointments")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<ApiResponse> getNurseAppointments(@PathVariable String nurseId) {
        try {
            List<AppointmentResponse> appointments = patientManagementService.getNurseAppointments(nurseId);
            return ResponseEntity.ok(new ApiResponse(true, "Nurse appointments retrieved successfully", appointments));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving nurse appointments: " + e.getMessage(), null));
        }
    }

    @GetMapping("/patient/{patientId}/appointments")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getPatientAppointments(@PathVariable String patientId) {
        try {
            List<AppointmentResponse> appointments = patientManagementService.getPatientAppointments(patientId);
            return ResponseEntity.ok(new ApiResponse(true, "Patient appointments retrieved successfully", appointments));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving patient appointments: " + e.getMessage(), null));
        }
    }

    @PostMapping("/patient/{patientId}/upload")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<ApiResponse> uploadPatientFile(
            @PathVariable String patientId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("uploadedBy") String uploadedBy,
            @RequestParam(value = "appointmentId", required = false) Long appointmentId) {
        try {
            String fileUrl = patientManagementService.uploadPatientFile(patientId, file, uploadedBy, appointmentId);
            return ResponseEntity.ok(new ApiResponse(true, "File uploaded successfully", fileUrl));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error uploading file: " + e.getMessage(), null));
        }
    }

    @GetMapping("/files/{fileId}/view")
    @PreAuthorize("hasAnyRole('NURSE','DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<Resource> viewFile(@PathVariable Long fileId) {
        try {
            Resource fileResource = patientManagementService.getFileAsResource(fileId);
            
            if (!fileResource.exists()) {
                return ResponseEntity.notFound().build();
            }

            String contentType = "application/octet-stream";
            if (fileResource.getFilename() != null) {
                String filename = fileResource.getFilename().toLowerCase();
                if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) {
                    contentType = "image/jpeg";
                } else if (filename.endsWith(".png")) {
                    contentType = "image/png";
                } else if (filename.endsWith(".gif")) {
                    contentType = "image/gif";
                } else if (filename.endsWith(".pdf")) {
                    contentType = "application/pdf";
                }
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileResource.getFilename() + "\"")
                    .body(fileResource);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/files/{fileId}/download")
    @PreAuthorize("hasAnyRole('PATIENT','DENTIST','NURSE','CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<Resource> downloadPatientFile(@PathVariable Long fileId) {
        try {
            Resource fileResource = patientManagementService.getFileAsResource(fileId);
            
            if (!fileResource.exists() || !fileResource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            String contentType = "application/octet-stream";
            if (fileResource.getFilename() != null) {
                String filename = fileResource.getFilename().toLowerCase();
                if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) {
                    contentType = "image/jpeg";
                } else if (filename.endsWith(".png")) {
                    contentType = "image/png";
                } else if (filename.endsWith(".gif")) {
                    contentType = "image/gif";
                } else if (filename.endsWith(".pdf")) {
                    contentType = "application/pdf";
                }
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileResource.getFilename() + "\"")
                    .body(fileResource);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}