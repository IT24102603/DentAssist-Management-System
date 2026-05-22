package com.dentassist.controller;

import com.dentassist.dto.response.ApiResponse;
import com.dentassist.repository.AppointmentRepository;
import com.dentassist.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "http://localhost:3000")
public class StatsController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse> getSummaryStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Count registered patients (users)
            long registeredUsers = patientRepository.count();
            stats.put("registeredUsers", registeredUsers);
            
            // Count total appointments managed
            long appointmentsManaged = appointmentRepository.count();
            stats.put("appointmentsManaged", appointmentsManaged);
            
            // Count scheduled appointments (not cancelled/rejected)
            long scheduledAppointments = appointmentRepository.countByStatusNotIn(
                java.util.Arrays.asList(
                    com.dentassist.enums.AppointmentStatus.CANCELLED,
                    com.dentassist.enums.AppointmentStatus.REJECTED
                )
            );
            stats.put("scheduledAppointments", scheduledAppointments);
            
            // Dental practices (always 1 for this single clinic)
            stats.put("dentalPractices", 1);
            
            // System uptime (mock value)
            stats.put("uptimePercent", 99.9);
            
            return ResponseEntity.ok(new ApiResponse(true, "Stats retrieved successfully", stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving stats: " + e.getMessage(), null));
        }
    }
}



