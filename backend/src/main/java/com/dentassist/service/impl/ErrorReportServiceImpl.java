package com.dentassist.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.dentassist.dto.request.ErrorReportRequest;
import com.dentassist.dto.response.ErrorReportResponse;
import com.dentassist.entity.ErrorReport;
import com.dentassist.entity.User;
import com.dentassist.repository.ErrorReportRepository;
import com.dentassist.repository.UserRepository;
import com.dentassist.service.ErrorReportService;

@Service
public class ErrorReportServiceImpl implements ErrorReportService {
    
    @Autowired
    private ErrorReportRepository errorReportRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Override
    public ErrorReportResponse createErrorReport(ErrorReportRequest request, String reporterEmail) {
        User reporter = userRepository.findByEmail(reporterEmail)
            .orElseThrow(() -> new RuntimeException("Reporter not found"));
        
        ErrorReport errorReport = new ErrorReport();
        errorReport.setReportedBy(reporter);
        errorReport.setReporterEmail(reporterEmail);
        errorReport.setReporterRole(reporter.getRole());
        errorReport.setErrorTitle(request.getErrorTitle());
        errorReport.setErrorDescription(request.getErrorDescription());
        errorReport.setSeverity(ErrorReport.ErrorSeverity.valueOf(request.getSeverity().toUpperCase()));
        errorReport.setErrorLocation(request.getErrorLocation());
        errorReport.setStepsToReproduce(request.getStepsToReproduce());
        errorReport.setBrowserInfo(request.getBrowserInfo());
        
        errorReport = errorReportRepository.save(errorReport);
        
        return convertToResponse(errorReport);
    }
    
    @Override
    public List<ErrorReportResponse> getAllErrorReports() {
        return errorReportRepository.findAllOrderByReportedAtDesc()
            .stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    public List<ErrorReportResponse> getErrorReportsByReporter(String reporterEmail) {
        User reporter = userRepository.findByEmail(reporterEmail)
            .orElseThrow(() -> new RuntimeException("Reporter not found"));
        
        return errorReportRepository.findByReportedByOrderByReportedAtDesc(reporter)
            .stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    public List<ErrorReportResponse> getActiveErrorReports() {
        return errorReportRepository.findActiveReportsOrderByPriority()
            .stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    public ErrorReportResponse updateErrorReportStatus(Long reportId, String status, String itNotes) {
        ErrorReport errorReport = errorReportRepository.findById(reportId)
            .orElseThrow(() -> new RuntimeException("Error report not found"));
        
        errorReport.setStatus(ErrorReport.ErrorStatus.valueOf(status.toUpperCase()));
        if (itNotes != null && !itNotes.trim().isEmpty()) {
            errorReport.setItNotes(itNotes);
        }
        
        errorReport = errorReportRepository.save(errorReport);
        
        return convertToResponse(errorReport);
    }
    
    @Override
    public ErrorReportResponse assignErrorReport(Long reportId, String assignedToEmail) {
        ErrorReport errorReport = errorReportRepository.findById(reportId)
            .orElseThrow(() -> new RuntimeException("Error report not found"));
        
        User assignedTo = userRepository.findByEmail(assignedToEmail)
            .orElseThrow(() -> new RuntimeException("Assigned user not found"));
        
        errorReport.setAssignedTo(assignedTo);
        errorReport.setStatus(ErrorReport.ErrorStatus.IN_PROGRESS);
        
        errorReport = errorReportRepository.save(errorReport);
        
        return convertToResponse(errorReport);
    }
    
    @Override
    public ErrorReportResponse resolveErrorReport(Long reportId, String resolution, String itNotes) {
        ErrorReport errorReport = errorReportRepository.findById(reportId)
            .orElseThrow(() -> new RuntimeException("Error report not found"));
        
        errorReport.setStatus(ErrorReport.ErrorStatus.RESOLVED);
        errorReport.setResolution(resolution);
        errorReport.setResolvedAt(LocalDateTime.now());
        
        if (itNotes != null && !itNotes.trim().isEmpty()) {
            errorReport.setItNotes(itNotes);
        }
        
        errorReport = errorReportRepository.save(errorReport);
        
        return convertToResponse(errorReport);
    }
    
    private ErrorReportResponse convertToResponse(ErrorReport errorReport) {
        ErrorReportResponse response = new ErrorReportResponse();
        response.setId(errorReport.getId());
        response.setReporterEmail(errorReport.getReporterEmail());
        response.setReporterRole(errorReport.getReporterRole().toString());
        response.setErrorTitle(errorReport.getErrorTitle());
        response.setErrorDescription(errorReport.getErrorDescription());
        response.setSeverity(errorReport.getSeverity().toString());
        response.setStatus(errorReport.getStatus().toString());
        response.setErrorLocation(errorReport.getErrorLocation());
        response.setStepsToReproduce(errorReport.getStepsToReproduce());
        response.setBrowserInfo(errorReport.getBrowserInfo());
        response.setIpAddress(errorReport.getIpAddress());
        
        if (errorReport.getAssignedTo() != null) {
            response.setAssignedToEmail(errorReport.getAssignedTo().getEmail());
        }
        
        response.setResolution(errorReport.getResolution());
        response.setItNotes(errorReport.getItNotes());
        response.setReportedAt(errorReport.getReportedAt());
        response.setUpdatedAt(errorReport.getUpdatedAt());
        response.setResolvedAt(errorReport.getResolvedAt());
        
        return response;
    }
}

