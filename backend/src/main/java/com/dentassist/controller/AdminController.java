package com.dentassist.controller;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.entity.AdminUser;
import com.dentassist.enums.Role;
import com.dentassist.repository.AdminUserRepository;
import com.dentassist.security.UserPrincipal;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('DENTIST','NURSE','CLINIC_MANAGER','RECEPTIONIST','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> getMyProfile(Authentication authentication) {
        AdminUser me = getAdmin(authentication);
        return ResponseEntity.ok(new ApiResponse(true, "Profile fetched", toUserResponse(me)));
    }

    @PutMapping("/me")
    @PreAuthorize("hasAnyRole('DENTIST','NURSE','CLINIC_MANAGER','RECEPTIONIST','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> updateMyProfile(Authentication authentication,
            @RequestBody AdminUser update) {
        AdminUser admin = getAdmin(authentication);
        if (update.getFirstName() != null)
            admin.setFirstName(update.getFirstName());
        if (update.getLastName() != null)
            admin.setLastName(update.getLastName());
        if (update.getPhoneNumber() != null)
            admin.setPhoneNumber(update.getPhoneNumber());
        if (update.getDateOfBirth() != null)
            admin.setDateOfBirth(update.getDateOfBirth());
        if (update.getProfileImageDataUrl() != null)
            admin.setProfileImageDataUrl(update.getProfileImageDataUrl());

        AdminUser saved = adminUserRepository.save(admin);
        return ResponseEntity.ok(new ApiResponse(true, "Profile updated", toUserResponse(saved)));
    }

    @DeleteMapping("/me")
    @PreAuthorize("hasAnyRole('DENTIST','NURSE','CLINIC_MANAGER','RECEPTIONIST','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> deleteMyAccount(Authentication authentication,
            @RequestBody DeleteAccountRequest body) {
        AdminUser admin = getAdmin(authentication);
        if (body == null || body.getPassword() == null || body.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Password is required"));
        }
        try {
            // Verify password by attempting authentication
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                    admin.getEmail(), body.getPassword()));
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(401).body(new ApiResponse(false, "Invalid password"));
        }

        // Delete the admin account
        adminUserRepository.delete(admin);
        return ResponseEntity.ok(new ApiResponse(true, "Account deleted"));
    }

    public static class DeleteAccountRequest {
        public String password;

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    @GetMapping("/doctors")
    @PreAuthorize("hasAnyRole('DENTIST','NURSE','CLINIC_MANAGER','RECEPTIONIST','IT_SUPPORT')")
    public ResponseEntity<ApiResponse> listDoctors() {
        List<AdminUser> doctors = adminUserRepository.findByRole(Role.DENTIST);
        List<UserResponse> result =
                doctors.stream().map(this::toUserResponse).collect(Collectors.toList());
        return ResponseEntity.ok(new ApiResponse(true, "Doctors fetched", result));
    }

    @GetMapping("/database-backup")
    @PreAuthorize("hasRole('IT_SUPPORT')")
    public ResponseEntity<ByteArrayResource> downloadDatabaseBackup() {
        try {
            // Create database backup using mysqldump
            ProcessBuilder processBuilder = new ProcessBuilder(
                "mysqldump", 
                "-u", "dentassist_user", 
                "-pDentAssist2025!", 
                "dentassist_db"
            );
            
            Process process = processBuilder.start();
            
            // Read the output
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            byte[] buffer = new byte[1024];
            int bytesRead;
            while ((bytesRead = process.getInputStream().read(buffer)) != -1) {
                outputStream.write(buffer, 0, bytesRead);
            }
            
            // Wait for process to complete
            int exitCode = process.waitFor();
            if (exitCode != 0) {
                throw new RuntimeException("Database backup failed with exit code: " + exitCode);
            }
            
            byte[] backupData = outputStream.toByteArray();
            ByteArrayResource resource = new ByteArrayResource(backupData);
            
            // Generate filename with timestamp
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd_HH-mm-ss"));
            String filename = "dentassist_db_backup_" + timestamp + ".sql";
            
            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(backupData.length)
                .body(resource);
                
        } catch (IOException | InterruptedException e) {
            throw new RuntimeException("Failed to create database backup: " + e.getMessage(), e);
        }
    }

    private AdminUser getAdmin(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String email = principal.getUsername();
        return adminUserRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Admin not found"));
    }

    private UserResponse toUserResponse(AdminUser user) {
        UserResponse r = new UserResponse();
        r.setId(user.getId());
        r.setEmail(user.getEmail());
        r.setFirstName(user.getFirstName());
        r.setLastName(user.getLastName());
        r.setPhoneNumber(user.getPhoneNumber());
        r.setDateOfBirth(user.getDateOfBirth());
        r.setRole(user.getRole());
        r.setIsActive(user.getIsActive());
        r.setCreatedAt(user.getCreatedAt());
        r.setProfileImageDataUrl(user.getProfileImageDataUrl());
        r.setShortCode(user.getId());
        return r;
    }
}


