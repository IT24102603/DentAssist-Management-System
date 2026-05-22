package com.dentassist.dto.request;

import jakarta.validation.constraints.NotBlank;

public class AssignStaffRequest {
    @NotBlank(message = "Dentist ID is required")
    private String dentistId;
    
    @NotBlank(message = "Nurse ID is required")
    private String nurseId;

    // Constructors
    public AssignStaffRequest() {}

    public AssignStaffRequest(String dentistId, String nurseId) {
        this.dentistId = dentistId;
        this.nurseId = nurseId;
    }

    // Getters and Setters
    public String getDentistId() {
        return dentistId;
    }

    public void setDentistId(String dentistId) {
        this.dentistId = dentistId;
    }

    public String getNurseId() {
        return nurseId;
    }

    public void setNurseId(String nurseId) {
        this.nurseId = nurseId;
    }
}