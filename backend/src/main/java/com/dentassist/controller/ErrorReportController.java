package com.dentassist.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.dentassist.dto.request.ErrorReportRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.ErrorReportResponse;
import com.dentassist.service.ErrorReportService;

@RestController
@RequestMapping("/api/error-reports")
@CrossOrigin(origins = "http://localhost:3000")
public class ErrorReportController {
    
    @Autowired
    private ErrorReportService errorReportService;
    
    // Create new error report (available to all authenticated users)
    @PostMapping
    public ResponseEntity<ApiResponse> createErrorReport(@RequestBody ErrorReportRequest request, Authentication authentication) {
        try {
            String reporterEmail = authentication.getName();
            ErrorReportResponse response = errorReportService.createErrorReport(request, reporterEmail);
            return ResponseEntity.ok(new ApiResponse(true, "Error report submitted successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to submit error report: " + e.getMessage(), null));
        }
    }
    
    // Get error reports by current user
    @GetMapping("/my-reports")
    public ResponseEntity<ApiResponse> getMyErrorReports(Authentication authentication) {
        try {
            String reporterEmail = authentication.getName();
            List<ErrorReportResponse> reports = errorReportService.getErrorReportsByReporter(reporterEmail);
            return ResponseEntity.ok(new ApiResponse(true, "Your error reports retrieved successfully", reports));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to retrieve your error reports: " + e.getMessage(), null));
        }
    }
    
    // Get specific error report by ID (for the reporter)
    @GetMapping("/{reportId}")
    public ResponseEntity<ApiResponse> getErrorReport(@PathVariable Long reportId, Authentication authentication) {
        try {
            String reporterEmail = authentication.getName();
            List<ErrorReportResponse> myReports = errorReportService.getErrorReportsByReporter(reporterEmail);
            
            ErrorReportResponse report = myReports.stream()
                .filter(r -> r.getId().equals(reportId))
                .findFirst()
                .orElse(null);
            
            if (report != null) {
                return ResponseEntity.ok(new ApiResponse(true, "Error report retrieved successfully", report));
            } else {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "Error report not found or access denied", null));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed to retrieve error report: " + e.getMessage(), null));
        }
    }
}

