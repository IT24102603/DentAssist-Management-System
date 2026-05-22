package com.dentassist.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.dentassist.enums.AppointmentStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = true)
    private Patient patient;

    @Column(nullable = false)
    private LocalDate appointmentDate;

    @Column(nullable = false)
    private LocalTime appointmentTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentStatus status = AppointmentStatus.PENDING;

    private String serviceType;

    private String doctorPreference;

    @Column(length = 1000)
    private String reasonForVisit;

    private String emergencyContact;

    // Contact details for public bookings (when patient is null)
    private String contactName;

    private String contactEmail;

    private String contactPhone;

    @Column(length = 2000)
    private String medicalHistory;

    @Column(length = 2000)
    private String notes;

    // Admin review fields
    private Boolean timeApproved;

    private Boolean doctorApproved;

    // Chosen/assigned doctor name or identifier (string for now)
    private String assignedDoctor;

    // Assigned dentist ID (for better filtering)
    @Column(nullable = true)
    private String assignedDentistId;

    // Cancellation & Rejection Tracking
    private Boolean cancelledByPatient;
    private String rejectionReason;

    // Completion Tracking
    private Boolean dentistCompleted = false;
    private Boolean nurseCompleted = false;
    private Boolean billGenerated = false;

    public Boolean getCancelledByPatient() {
        return cancelledByPatient;
    }

    public void setCancelledByPatient(Boolean cancelledByPatient) {
        this.cancelledByPatient = cancelledByPatient;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Patient getPatient() {
        return patient;
    }

    public void setPatient(Patient patient) {
        this.patient = patient;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public LocalTime getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(LocalTime appointmentTime) {
        this.appointmentTime = appointmentTime;
    }

    public AppointmentStatus getStatus() {
        return status;
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
    }

    public String getServiceType() {
        return serviceType;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public String getDoctorPreference() {
        return doctorPreference;
    }

    public void setDoctorPreference(String doctorPreference) {
        this.doctorPreference = doctorPreference;
    }

    public String getReasonForVisit() {
        return reasonForVisit;
    }

    public void setReasonForVisit(String reasonForVisit) {
        this.reasonForVisit = reasonForVisit;
    }

    public String getEmergencyContact() {
        return emergencyContact;
    }

    public void setEmergencyContact(String emergencyContact) {
        this.emergencyContact = emergencyContact;
    }

    public String getContactName() {
        return contactName;
    }

    public void setContactName(String contactName) {
        this.contactName = contactName;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public String getMedicalHistory() {
        return medicalHistory;
    }

    public void setMedicalHistory(String medicalHistory) {
        this.medicalHistory = medicalHistory;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Boolean getTimeApproved() {
        return timeApproved;
    }

    public void setTimeApproved(Boolean timeApproved) {
        this.timeApproved = timeApproved;
    }

    public Boolean getDoctorApproved() {
        return doctorApproved;
    }

    public void setDoctorApproved(Boolean doctorApproved) {
        this.doctorApproved = doctorApproved;
    }

    public String getAssignedDoctor() {
        return assignedDoctor;
    }

    public void setAssignedDoctor(String assignedDoctor) {
        this.assignedDoctor = assignedDoctor;
    }

    public String getAssignedDentistId() {
        return assignedDentistId;
    }

    public void setAssignedDentistId(String assignedDentistId) {
        this.assignedDentistId = assignedDentistId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // Completion Tracking Getters and Setters
    public Boolean getDentistCompleted() {
        return dentistCompleted;
    }

    public void setDentistCompleted(Boolean dentistCompleted) {
        this.dentistCompleted = dentistCompleted;
    }

    public Boolean getNurseCompleted() {
        return nurseCompleted;
    }

    public void setNurseCompleted(Boolean nurseCompleted) {
        this.nurseCompleted = nurseCompleted;
    }

    public Boolean getBillGenerated() {
        return billGenerated;
    }

    public void setBillGenerated(Boolean billGenerated) {
        this.billGenerated = billGenerated;
    }
}


