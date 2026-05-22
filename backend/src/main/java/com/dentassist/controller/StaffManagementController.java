package com.dentassist.controller;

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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.request.AssignStaffRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.StaffMemberResponse;
import com.dentassist.security.UserPrincipal;
import com.dentassist.service.StaffManagementService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/staff")
@CrossOrigin(origins = "http://localhost:3000")
public class StaffManagementController {

    @Autowired
    private StaffManagementService staffManagementService;

    @GetMapping("/dentists")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','NURSE','DENTIST')")
    public ResponseEntity<ApiResponse> getAllDentists() {
        try {
            List<StaffMemberResponse> dentists = staffManagementService.getAllDentists();
            return ResponseEntity.ok(new ApiResponse(true, "Dentists retrieved successfully", dentists));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving dentists: " + e.getMessage(), null));
        }
    }

    @GetMapping("/nurses")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','NURSE','DENTIST')")
    public ResponseEntity<ApiResponse> getAllNurses() {
        try {
            List<StaffMemberResponse> nurses = staffManagementService.getAllNurses();
            return ResponseEntity.ok(new ApiResponse(true, "Nurses retrieved successfully", nurses));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving nurses: " + e.getMessage(), null));
        }
    }

    @PostMapping("/assign")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> assignNurseToDentist(@Valid @RequestBody AssignStaffRequest request,
                                                           Authentication authentication) {
        try {
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String assignedById = principal.getUser().getId();
            
            staffManagementService.assignNurseToDentist(request.getDentistId(), request.getNurseId(), assignedById);
            return ResponseEntity.ok(new ApiResponse(true, "Nurse assigned to dentist successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error assigning staff: " + e.getMessage(), null));
        }
    }

    @DeleteMapping("/assign/{dentistId}/{nurseId}")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> removeAssignment(@PathVariable String dentistId,
                                                       @PathVariable String nurseId) {
        try {
            staffManagementService.removeAssignment(dentistId, nurseId);
            return ResponseEntity.ok(new ApiResponse(true, "Assignment removed successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error removing assignment: " + e.getMessage(), null));
        }
    }

    @GetMapping("/dentist/{dentistId}/nurses")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','NURSE','DENTIST')")
    public ResponseEntity<ApiResponse> getNursesForDentist(@PathVariable String dentistId) {
        try {
            List<StaffMemberResponse> nurses = staffManagementService.getNursesForDentist(dentistId);
            return ResponseEntity.ok(new ApiResponse(true, "Nurses for dentist retrieved successfully", nurses));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving nurses: " + e.getMessage(), null));
        }
    }

    @GetMapping("/nurse/{nurseId}/dentists")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','NURSE','DENTIST')")
    public ResponseEntity<ApiResponse> getDentistsForNurse(@PathVariable String nurseId) {
        try {
            List<StaffMemberResponse> dentists = staffManagementService.getDentistsForNurse(nurseId);
            return ResponseEntity.ok(new ApiResponse(true, "Dentists for nurse retrieved successfully", dentists));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving dentists: " + e.getMessage(), null));
        }
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getAllAssignments() {
        try {
            List<StaffMemberResponse> assignments = staffManagementService.getAllAssignments();
            return ResponseEntity.ok(new ApiResponse(true, "Assignments retrieved successfully", assignments));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving assignments: " + e.getMessage(), null));
        }
    }
}