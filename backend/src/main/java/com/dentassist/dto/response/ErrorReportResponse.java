package com.dentassist.dto.response;

import java.time.LocalDateTime;

public class ErrorReportResponse {
    private Long id;
    private String reporterEmail;
    private String reporterRole;
    private String errorTitle;
    private String errorDescription;
    private String severity;
    private String status;
    private String errorLocation;
    private String stepsToReproduce;
    private String browserInfo;
    private String ipAddress;
    private String assignedToEmail;
    private String resolution;
    private String itNotes;
    private LocalDateTime reportedAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;
    
    // Constructors
    public ErrorReportResponse() {}
    
    public ErrorReportResponse(Long id, String reporterEmail, String reporterRole, 
                              String errorTitle, String errorDescription, String severity, String status) {
        this.id = id;
        this.reporterEmail = reporterEmail;
        this.reporterRole = reporterRole;
        this.errorTitle = errorTitle;
        this.errorDescription = errorDescription;
        this.severity = severity;
        this.status = status;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getReporterEmail() {
        return reporterEmail;
    }
    
    public void setReporterEmail(String reporterEmail) {
        this.reporterEmail = reporterEmail;
    }
    
    public String getReporterRole() {
        return reporterRole;
    }
    
    public void setReporterRole(String reporterRole) {
        this.reporterRole = reporterRole;
    }
    
    public String getErrorTitle() {
        return errorTitle;
    }
    
    public void setErrorTitle(String errorTitle) {
        this.errorTitle = errorTitle;
    }
    
    public String getErrorDescription() {
        return errorDescription;
    }
    
    public void setErrorDescription(String errorDescription) {
        this.errorDescription = errorDescription;
    }
    
    public String getSeverity() {
        return severity;
    }
    
    public void setSeverity(String severity) {
        this.severity = severity;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public String getErrorLocation() {
        return errorLocation;
    }
    
    public void setErrorLocation(String errorLocation) {
        this.errorLocation = errorLocation;
    }
    
    public String getStepsToReproduce() {
        return stepsToReproduce;
    }
    
    public void setStepsToReproduce(String stepsToReproduce) {
        this.stepsToReproduce = stepsToReproduce;
    }
    
    public String getBrowserInfo() {
        return browserInfo;
    }
    
    public void setBrowserInfo(String browserInfo) {
        this.browserInfo = browserInfo;
    }
    
    public String getIpAddress() {
        return ipAddress;
    }
    
    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }
    
    public String getAssignedToEmail() {
        return assignedToEmail;
    }
    
    public void setAssignedToEmail(String assignedToEmail) {
        this.assignedToEmail = assignedToEmail;
    }
    
    public String getResolution() {
        return resolution;
    }
    
    public void setResolution(String resolution) {
        this.resolution = resolution;
    }
    
    public String getItNotes() {
        return itNotes;
    }
    
    public void setItNotes(String itNotes) {
        this.itNotes = itNotes;
    }
    
    public LocalDateTime getReportedAt() {
        return reportedAt;
    }
    
    public void setReportedAt(LocalDateTime reportedAt) {
        this.reportedAt = reportedAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }
    
    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }
}

