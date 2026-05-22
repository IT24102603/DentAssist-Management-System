package com.dentassist.dto.request;

public class PatientVitalsRequest {
    private String bloodPressure;
    private String heartRate;
    private String temperature;
    private String weight;
    private String height;
    private String notes;
    private Long appointmentId;
    private String nurseId;
    private String patientName;
    private java.time.LocalDate appointmentDate;
    private java.time.LocalTime appointmentTime;

    // Constructors
    public PatientVitalsRequest() {}

    public PatientVitalsRequest(String bloodPressure, String heartRate, String temperature, 
                               String weight, String height, String notes) {
        this.bloodPressure = bloodPressure;
        this.heartRate = heartRate;
        this.temperature = temperature;
        this.weight = weight;
        this.height = height;
        this.notes = notes;
    }

    // Getters and Setters
    public String getBloodPressure() {
        return bloodPressure;
    }

    public void setBloodPressure(String bloodPressure) {
        this.bloodPressure = bloodPressure;
    }

    public String getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(String heartRate) {
        this.heartRate = heartRate;
    }

    public String getTemperature() {
        return temperature;
    }

    public void setTemperature(String temperature) {
        this.temperature = temperature;
    }

    public String getWeight() {
        return weight;
    }

    public void setWeight(String weight) {
        this.weight = weight;
    }

    public String getHeight() {
        return height;
    }

    public void setHeight(String height) {
        this.height = height;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public String getNurseId() {
        return nurseId;
    }

    public void setNurseId(String nurseId) {
        this.nurseId = nurseId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public java.time.LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(java.time.LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public java.time.LocalTime getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(java.time.LocalTime appointmentTime) {
        this.appointmentTime = appointmentTime;
    }
}