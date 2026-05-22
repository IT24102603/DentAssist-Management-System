package com.dentassist.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.NotificationResponse;
import com.dentassist.entity.Patient;
import com.dentassist.repository.PatientRepository;
import com.dentassist.security.UserPrincipal;
import com.dentassist.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private PatientRepository patientRepository;

    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> list(Authentication authentication) {
        Patient patient = getPatient(authentication);
        List<NotificationResponse> items = notificationService.getRecent(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Notifications fetched", items));
    }

    @GetMapping("/unread-count")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> unreadCount(Authentication authentication) {
        Patient patient = getPatient(authentication);
        long count = notificationService.getUnreadCount(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Unread count fetched", count));
    }

    @PostMapping("/mark-all-read")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> markAllRead(Authentication authentication) {
        Patient patient = getPatient(authentication);
        notificationService.markAllRead(patient);
        return ResponseEntity.ok(new ApiResponse(true, "Marked as read"));
    }

    @PostMapping("/{id}/mark-read")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse> markAsRead(@PathVariable Long id, Authentication authentication) {
        Patient patient = getPatient(authentication);
        notificationService.markAsRead(id, patient);
        return ResponseEntity.ok(new ApiResponse(true, "Notification marked as read"));
    }

    private Patient getPatient(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String email = principal.getUsername();
        return patientRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
    }
}


