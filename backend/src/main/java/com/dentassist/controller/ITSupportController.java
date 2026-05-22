package com.dentassist.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.dentassist.dto.request.ErrorReportRequest;
import com.dentassist.dto.request.PasswordResetRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.ErrorReportResponse;
import com.dentassist.dto.response.LoginStatsResponse;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.entity.User;
import com.dentassist.repository.UserRepository;
import com.dentassist.service.ErrorReportService;
import com.dentassist.service.LoginTrackingService;
import com.dentassist.service.UserService;

@RestController
@RequestMapping("/api/it-support")
@CrossOrigin(origins = "http://localhost:3000")
public class ITSupportController {
    
    @Autowired
    private LoginTrackingService loginTrackingService;
    
    @Autowired
    private ErrorReportService errorReportService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private UserRepository userRepository;
    
    // Login Statistics
    @GetMapping("/login-stats")
    public ResponseEntity<ApiResponse> getLoginStatistics(Authentication authentication) {
        try {
            LoginStatsResponse stats = loginTrackingService.getLoginStatistics();
            return ResponseEntity.ok(new ApiResponse(true, "Login statistics retrieved successfully", stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to retrieve login statistics: " + e.getMessage(), null));
        }
    }
    
    // Error Reports Management
    @GetMapping("/error-reports")
    public ResponseEntity<ApiResponse> getAllErrorReports(Authentication authentication) {
        try {
            List<ErrorReportResponse> reports = errorReportService.getAllErrorReports();
            return ResponseEntity.ok(new ApiResponse(true, "Error reports retrieved successfully", reports));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to retrieve error reports: " + e.getMessage(), null));
        }
    }
    
    @GetMapping("/error-reports/active")
    public ResponseEntity<ApiResponse> getActiveErrorReports(Authentication authentication) {
        try {
            List<ErrorReportResponse> reports = errorReportService.getActiveErrorReports();
            return ResponseEntity.ok(new ApiResponse(true, "Active error reports retrieved successfully", reports));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to retrieve active error reports: " + e.getMessage(), null));
        }
    }
    
    @PostMapping("/error-reports/{reportId}/assign")
    public ResponseEntity<ApiResponse> assignErrorReport(@PathVariable Long reportId, @RequestBody String assignedToEmail, Authentication authentication) {
        try {
            ErrorReportResponse response = errorReportService.assignErrorReport(reportId, assignedToEmail);
            return ResponseEntity.ok(new ApiResponse(true, "Error report assigned successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to assign error report: " + e.getMessage(), null));
        }
    }
    
    @PostMapping("/error-reports/{reportId}/resolve")
    public ResponseEntity<ApiResponse> resolveErrorReport(@PathVariable Long reportId, 
                                                         @RequestParam String resolution, 
                                                         @RequestParam(required = false) String itNotes,
                                                         Authentication authentication) {
        try {
            ErrorReportResponse response = errorReportService.resolveErrorReport(reportId, resolution, itNotes);
            return ResponseEntity.ok(new ApiResponse(true, "Error report resolved successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to resolve error report: " + e.getMessage(), null));
        }
    }
    
    @PostMapping("/error-reports/{reportId}/status")
    public ResponseEntity<ApiResponse> updateErrorReportStatus(@PathVariable Long reportId, 
                                                              @RequestParam String status, 
                                                              @RequestParam(required = false) String itNotes,
                                                              Authentication authentication) {
        try {
            ErrorReportResponse response = errorReportService.updateErrorReportStatus(reportId, status, itNotes);
            return ResponseEntity.ok(new ApiResponse(true, "Error report status updated successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to update error report status: " + e.getMessage(), null));
        }
    }
    
    // Password Management
    @GetMapping("/users")
    public ResponseEntity<ApiResponse> getAllUsers(Authentication authentication) {
        try {
            List<UserResponse> users = userService.getAllUsers();
            return ResponseEntity.ok(new ApiResponse(true, "Users retrieved successfully", users));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to retrieve users: " + e.getMessage(), null));
        }
    }
    
    @PostMapping("/users/{userId}/reset-password")
    public ResponseEntity<ApiResponse> resetUserPassword(@PathVariable String userId, 
                                                        @RequestBody PasswordResetRequest request,
                                                        Authentication authentication) {
        try {
            // Check if the current user is IT Support
            User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Current user not found"));
            
            if (!currentUser.getRole().toString().equals("IT_SUPPORT")) {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "Only IT Support can reset passwords", null));
            }
            
            // Get the user to reset
            User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Target user not found"));
            
            // Prevent IT Support from resetting their own password or other IT Support passwords
            if (targetUser.getRole().toString().equals("IT_SUPPORT")) {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "Cannot reset IT Support passwords", null));
            }
            
            // Reset the password
            boolean success = userService.resetPassword(userId, request.getNewPassword(), request.getReason());
            
            if (success) {
                return ResponseEntity.ok(new ApiResponse(true, "Password reset successfully", null));
            } else {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to reset password", null));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to reset password: " + e.getMessage(), null));
        }
    }
}

