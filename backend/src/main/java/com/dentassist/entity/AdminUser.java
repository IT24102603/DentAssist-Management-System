package com.dentassist.entity;

import java.time.LocalDate;
import com.dentassist.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "admin_users")
@PrimaryKeyJoinColumn(name = "user_id")
public class AdminUser extends User {
    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false)
    private String phoneNumber;

    private LocalDate dateOfBirth;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String profileImageDataUrl;

    // Constructors
    public AdminUser() {
        super();
    }

    public AdminUser(String firstName, String lastName, String email, String password,
            String phoneNumber, Role role) {
        super(email, password, role);
        this.firstName = firstName;
        this.lastName = lastName;
        this.phoneNumber = phoneNumber;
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
