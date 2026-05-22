package com.dentassist.dto.response;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import com.dentassist.dto.request.PatientVitalsRequest;
import com.dentassist.enums.AppointmentStatus;

/**
 * Comprehensive appointment report containing all related data:
 * - Appointment details
 * - Dentist treatment notes
 * - Nurse vitals
 * - Patient files
 * - Generated bills
 */
public class AppointmentReportResponse {
    
    // Appointment Basic Information
    private Long appointmentId;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private AppointmentStatus status;
    private String serviceType;
    private String reasonForVisit;
    
    // Patient Information
    private String patientId;
    private String patientName;
    private String patientEmail;
    private String patientPhone;
    
    // Assigned Staff
    private String assignedDentist;
    private String assignedDentistId;
    
    // Completion Status
    private Boolean dentistCompleted;
    private Boolean nurseCompleted;
    private Boolean billGenerated;
    
    // Dentist Treatment Information
    private List<TreatmentRecordResponse> treatments;
    
    // Nurse Vitals Information
    private PatientVitalsRequest vitals;
    
    // Patient Files
    private List<PatientFileResponse> files;
    
    // Bills
    private List<BillResponse> bills;
    
    // Constructors
    public AppointmentReportResponse() {}

    // Getters and Setters
    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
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

    public String getReasonForVisit() {
        return reasonForVisit;
    }

    public void setReasonForVisit(String reasonForVisit) {
        this.reasonForVisit = reasonForVisit;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getPatientEmail() {
        return patientEmail;
    }

    public void setPatientEmail(String patientEmail) {
        this.patientEmail = patientEmail;
    }

    public String getPatientPhone() {
        return patientPhone;
    }

    public void setPatientPhone(String patientPhone) {
        this.patientPhone = patientPhone;
    }

    public String getAssignedDentist() {
        return assignedDentist;
    }

    public void setAssignedDentist(String assignedDentist) {
        this.assignedDentist = assignedDentist;
    }

    public String getAssignedDentistId() {
        return assignedDentistId;
    }

    public void setAssignedDentistId(String assignedDentistId) {
        this.assignedDentistId = assignedDentistId;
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

    public List<TreatmentRecordResponse> getTreatments() {
        return treatments;
    }

    public void setTreatments(List<TreatmentRecordResponse> treatments) {
        this.treatments = treatments;
    }

    public PatientVitalsRequest getVitals() {
        return vitals;
    }

    public void setVitals(PatientVitalsRequest vitals) {
        this.vitals = vitals;
    }

    public List<PatientFileResponse> getFiles() {
        return files;
    }

    public void setFiles(List<PatientFileResponse> files) {
        this.files = files;
    }

    public List<BillResponse> getBills() {
        return bills;
    }

    public void setBills(List<BillResponse> bills) {
        this.bills = bills;
    }
}

