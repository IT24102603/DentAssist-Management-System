package com.dentassist.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public class StaffMemberResponse {
    private String id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String role;
    private boolean isActive;
    private LocalDateTime createdAt;
    private List<String> assignedToIds; // IDs of assigned dentists/nurses
    private List<String> assignedToNames; // Names of assigned dentists/nurses

    // Constructors
    public StaffMemberResponse() {}

    public StaffMemberResponse(String id, String firstName, String lastName, String email, 
                              String phoneNumber, String role, boolean isActive, LocalDateTime createdAt) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.role = role;
        this.isActive = isActive;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public List<String> getAssignedToIds() {
        return assignedToIds;
    }

    public void setAssignedToIds(List<String> assignedToIds) {
        this.assignedToIds = assignedToIds;
    }

    public List<String> getAssignedToNames() {
        return assignedToNames;
    }

    public void setAssignedToNames(List<String> assignedToNames) {
        this.assignedToNames = assignedToNames;
    }
}