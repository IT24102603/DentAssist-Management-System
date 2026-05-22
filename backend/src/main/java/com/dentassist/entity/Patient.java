package com.dentassist.entity;

import java.time.LocalDate;
import com.dentassist.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "patients")
@PrimaryKeyJoinColumn(name = "user_id")
public class Patient extends User {
    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    private String phoneNumber;

    private LocalDate dateOfBirth;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String profileImageDataUrl;

    // Constructors
    public Patient() {
        super();
        this.setRole(Role.PATIENT);
    }

    public Patient(String firstName, String lastName, String email, String password) {
        super(email, password, Role.PATIENT);
        this.firstName = firstName;
        this.lastName = lastName;
    }

    // Getters and Setters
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

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getProfileImageDataUrl() {
        return profileImageDataUrl;
    }

    public void setProfileImageDataUrl(String profileImageDataUrl) {
        this.profileImageDataUrl = profileImageDataUrl;
    }

}
