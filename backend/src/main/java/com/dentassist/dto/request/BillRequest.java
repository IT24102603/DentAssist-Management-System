package com.dentassist.dto.request;

import java.math.BigDecimal;

public class BillRequest {
    private Long appointmentId;
    private String patientId;
    private String patientName;
    private String serviceType;
    private BigDecimal baseAmount;
    private BigDecimal additionalCharges;
    private BigDecimal totalAmount;
    private String notes;
    private Boolean confirmed;

    public BillRequest() {
    }

    public BillRequest(Long appointmentId, String patientId, String patientName, String serviceType,
                       BigDecimal baseAmount, BigDecimal additionalCharges, BigDecimal totalAmount,
                       String notes, Boolean confirmed) {
        this.appointmentId = appointmentId;
        this.patientId = patientId;
        this.patientName = patientName;
        this.serviceType = serviceType;
        this.baseAmount = baseAmount;
        this.additionalCharges = additionalCharges;
        this.totalAmount = totalAmount;
        this.notes = notes;
        this.confirmed = confirmed;
    }

    // Getters and Setters
    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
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

    public String getServiceType() {
        return serviceType;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public BigDecimal getBaseAmount() {
        return baseAmount;
    }

    public void setBaseAmount(BigDecimal baseAmount) {
        this.baseAmount = baseAmount;
    }

    public BigDecimal getAdditionalCharges() {
        return additionalCharges;
    }

    public void setAdditionalCharges(BigDecimal additionalCharges) {
        this.additionalCharges = additionalCharges;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Boolean getConfirmed() {
        return confirmed;
    }

    public void setConfirmed(Boolean confirmed) {
        this.confirmed = confirmed;
    }
}
