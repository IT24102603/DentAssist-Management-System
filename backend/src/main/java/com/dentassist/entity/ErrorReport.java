package com.dentassist.entity;

import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.dentassist.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "error_reports")
public class ErrorReport {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "reported_by_user_id", nullable = false)
    private User reportedBy;
    
    @Column(nullable = false)
    private String reporterEmail;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role reporterRole;
    
    @Column(nullable = false, length = 200)
    private String errorTitle;
    
    @Column(nullable = false, length = 2000)
    private String errorDescription;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ErrorSeverity severity;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ErrorStatus status = ErrorStatus.PENDING;
    
    @Column(length = 500)
    private String errorLocation;
    
    @Column(length = 1000)
    private String stepsToReproduce;
    
    @Column(length = 200)
    private String browserInfo;
    
    @Column(length = 45)
    private String ipAddress;
    
    @ManyToOne
    @JoinColumn(name = "assigned_to_user_id")
    private User assignedTo;
    
    @Column(length = 2000)
    private String resolution;
    
    @Column(length = 2000)
    private String itNotes;
    
    @CreationTimestamp
    private LocalDateTime reportedAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
    
    private LocalDateTime resolvedAt;
    
    // Constructors
    public ErrorReport() {}
    
    public ErrorReport(User reportedBy, String errorTitle, String errorDescription, ErrorSeverity severity) {
        this.reportedBy = reportedBy;
        this.reporterEmail = reportedBy.getEmail();
        this.reporterRole = reportedBy.getRole();
        this.errorTitle = errorTitle;
        this.errorDescription = errorDescription;
        this.severity = severity;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public User getReportedBy() {
        return reportedBy;
    }
    
    public void setReportedBy(User reportedBy) {
        this.reportedBy = reportedBy;
    }
    
    public String getReporterEmail() {
        return reporterEmail;
    }
    
    public void setReporterEmail(String reporterEmail) {
        this.reporterEmail = reporterEmail;
    }
    
    public Role getReporterRole() {
        return reporterRole;
    }
    
    public void setReporterRole(Role reporterRole) {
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
    
    public ErrorSeverity getSeverity() {
        return severity;
    }
    
    public void setSeverity(ErrorSeverity severity) {
        this.severity = severity;
    }
    
    public ErrorStatus getStatus() {
        return status;
    }
    
    public void setStatus(ErrorStatus status) {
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
    
    public User getAssignedTo() {
        return assignedTo;
    }
    
    public void setAssignedTo(User assignedTo) {
        this.assignedTo = assignedTo;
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
    
    public enum ErrorSeverity {
        LOW, MEDIUM, HIGH, CRITICAL
    }
    
    public enum ErrorStatus {
        PENDING, IN_PROGRESS, RESOLVED, CLOSED
    }
}

