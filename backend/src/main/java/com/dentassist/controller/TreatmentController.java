package com.dentassist.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.request.TreatmentRecordRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.TreatmentRecordResponse;
import com.dentassist.entity.Patient;
import com.dentassist.repository.PatientRepository;
import com.dentassist.security.UserPrincipal;
import com.dentassist.service.TreatmentService;

@RestController
@RequestMapping("/api/treatments")
@CrossOrigin(origins = "http://localhost:3000")
public class TreatmentController {

    @Autowired
    private TreatmentService treatmentService;

    @Autowired
    private PatientRepository patientRepository;

    public static class TreatmentRequest {
        public String dentistName;
        public String notes;
        public String prescriptions;
        public String scansSummary;
        public boolean confirm;
    }

    @PostMapping("/{appointmentId}")
    @PreAuthorize("hasRole('DENTIST')")
    public ResponseEntity<ApiResponse> addOrUpdate(@PathVariable Long appointmentId,
            @RequestBody TreatmentRequest req, Authentication authentication) {
        // Get the patient from the appointment, not from the request
        TreatmentRecordResponse r = treatmentService.addOrUpdateTreatment(appointmentId,
                req.dentistName, null, req.notes, req.prescriptions, req.scansSummary, req.confirm);
        return ResponseEntity.ok(new ApiResponse(true, "Treatment updated", r));
    }

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> createTreatmentRecord(@RequestBody TreatmentRecordRequest request) {
        try {
            TreatmentRecordResponse response = treatmentService.createTreatmentRecord(request);
            return ResponseEntity.ok(new ApiResponse(true, "Treatment record created successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Error creating treatment record: " + e.getMessage(), null));
        }
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> listMine(Authentication authentication) {
        Patient patient = getPatient(authentication);
        List<TreatmentRecordResponse> list = treatmentService.listForPatient(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Treatments fetched", list));
    }

    @GetMapping("/by-appointment/{appointmentId}")
    @PreAuthorize("hasAnyRole('DENTIST','CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> listByAppointment(@PathVariable String appointmentId) {
        List<TreatmentRecordResponse> list = treatmentService.listForAppointment(appointmentId);
        return ResponseEntity.ok(new ApiResponse(true, "Treatments fetched", list));
    }

    @GetMapping("/patient/{patientId}/for-nurse")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<ApiResponse> getTreatmentsForNurse(@PathVariable String patientId, Authentication authentication) {
        try {
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String nurseId = principal.getUser().getId();
            
            List<TreatmentRecordResponse> treatments = treatmentService.getTreatmentsByPatientForNurse(patientId, nurseId);
            return ResponseEntity.ok(new ApiResponse(true, "Treatments retrieved successfully", treatments));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Error retrieving treatments: " + e.getMessage(), null));
        }
    }

    @GetMapping("/patient/{patientId}/for-dentist")
    @PreAuthorize("hasRole('DENTIST')")
    public ResponseEntity<ApiResponse> getTreatmentsForDentist(@PathVariable String patientId, Authentication authentication) {
        try {
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String dentistId = principal.getUser().getId();
            
            List<TreatmentRecordResponse> treatments = treatmentService.getTreatmentsByPatientForDentist(patientId, dentistId);
            return ResponseEntity.ok(new ApiResponse(true, "Treatments retrieved successfully", treatments));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Error retrieving treatments: " + e.getMessage(), null));
        }
    }

    @GetMapping("/accessible-to-nurse")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<ApiResponse> getAllTreatmentsForNurse(Authentication authentication) {
        try {
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String nurseId = principal.getUser().getId();
            
            List<TreatmentRecordResponse> treatments = treatmentService.getAllTreatmentsAccessibleToNurse(nurseId);
            return ResponseEntity.ok(new ApiResponse(true, "Accessible treatments retrieved successfully", treatments));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Error retrieving treatments: " + e.getMessage(), null));
        }
    }

    @GetMapping("/accessible-to-dentist")
    @PreAuthorize("hasRole('DENTIST')")
    public ResponseEntity<ApiResponse> getAllTreatmentsForDentist(Authentication authentication) {
        try {
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String dentistId = principal.getUser().getId();
            
            List<TreatmentRecordResponse> treatments = treatmentService.getAllTreatmentsAccessibleToDentist(dentistId);
            return ResponseEntity.ok(new ApiResponse(true, "Accessible treatments retrieved successfully", treatments));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Error retrieving treatments: " + e.getMessage(), null));
        }
    }

    private Patient getPatient(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String email = principal.getUsername();
        return patientRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
    }

    private Patient getPatientFromOptional(TreatmentRequest req) {
        // For now, treatment record links to the actual patient via the appointment in service
        // layer.
        return null;
    }
}


