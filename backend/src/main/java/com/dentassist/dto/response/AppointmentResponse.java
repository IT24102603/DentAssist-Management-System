package com.dentassist.dto.response;

import java.time.LocalDate;
import java.time.LocalTime;
import com.dentassist.enums.AppointmentStatus;

public class AppointmentResponse {
    private Long id;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private AppointmentStatus status;
    private String serviceType;
    private String doctorPreference;
    private String reasonForVisit;
    private String emergencyContact;
    private String medicalHistory;
    private String notes;
    private String contactName;
    private String contactEmail;
    private String contactPhone;

    // Patient details (if booked by a registered patient)
    private String patientId;
    private String patientFirstName;
    private String patientLastName;
    private String patientEmail;
    private String patientPhoneNumber;

    // Admin review fields
    private Boolean timeApproved;
    private Boolean doctorApproved;
    private String assignedDoctor;
    private String assignedDentistId;
    private Boolean cancelledByPatient;
    private String rejectionReason;

    // Completion tracking fields
    private Boolean dentistCompleted;
    private Boolean nurseCompleted;
    private Boolean billGenerated;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getPatientFirstName() {
        return patientFirstName;
    }

    public void setPatientFirstName(String patientFirstName) {
        this.patientFirstName = patientFirstName;
    }

    public String getPatientLastName() {
        return patientLastName;
    }

    public void setPatientLastName(String patientLastName) {
        this.patientLastName = patientLastName;
    }

    public String getPatientEmail() {
        return patientEmail;
    }

    public void setPatientEmail(String patientEmail) {
        this.patientEmail = patientEmail;
    }

    public String getPatientPhoneNumber() {
        return patientPhoneNumber;
    }

    public void setPatientPhoneNumber(String patientPhoneNumber) {
        this.patientPhoneNumber = patientPhoneNumber;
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


