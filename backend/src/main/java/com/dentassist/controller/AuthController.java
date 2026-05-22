package com.dentassist.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestHeader;
import jakarta.servlet.http.HttpServletRequest;
import com.dentassist.dto.request.AdminRegisterRequest;
import com.dentassist.dto.request.LoginRequest;
import com.dentassist.dto.request.PatientRegisterRequest;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.AuthResponse;
import com.dentassist.service.AuthService;
import com.dentassist.service.LoginTrackingService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private AuthService authService; // Use AuthService instead of UserService
    
    @Autowired
    private LoginTrackingService loginTrackingService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(@Valid @RequestBody LoginRequest request, 
                                           HttpServletRequest httpRequest,
                                           @RequestHeader(value = "User-Agent", defaultValue = "Unknown") String userAgent) {
        try {
            AuthResponse authResponse = authService.login(request);
            
            // Log successful login
            String ipAddress = getClientIpAddress(httpRequest);
            loginTrackingService.logSuccessfulLogin(request.getEmail(), ipAddress, userAgent);
            
            ApiResponse response = new ApiResponse(true, "Login successful", authResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            // Log failed login
            String ipAddress = getClientIpAddress(httpRequest);
            loginTrackingService.logFailedLogin(request.getEmail(), ipAddress, userAgent, e.getMessage());
            throw e;
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse> registerPatient(
            @Valid @RequestBody PatientRegisterRequest request) {
        AuthResponse authResponse = authService.registerPatient(request);
        ApiResponse response = new ApiResponse(true, "Registration successful", authResponse);
        return ResponseEntity.ok(response);
    }

    // Admin-only auth endpoints
    @PostMapping("/admin/login")
    public ResponseEntity<ApiResponse> adminLogin(@Valid @RequestBody LoginRequest request,
                                                HttpServletRequest httpRequest,
                                                @RequestHeader(value = "User-Agent", defaultValue = "Unknown") String userAgent) {
        try {
            AuthResponse authResponse = authService.adminLogin(request);
            
            // Log successful admin login
            String ipAddress = getClientIpAddress(httpRequest);
            loginTrackingService.logSuccessfulLogin(request.getEmail(), ipAddress, userAgent);
            
            ApiResponse response = new ApiResponse(true, "Admin login successful", authResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            // Log failed admin login
            String ipAddress = getClientIpAddress(httpRequest);
            loginTrackingService.logFailedLogin(request.getEmail(), ipAddress, userAgent, e.getMessage());
            throw e;
        }
    }

    @PostMapping("/admin/signup")
    public ResponseEntity<ApiResponse> registerAdmin(
            @Valid @RequestBody AdminRegisterRequest request) {
        AuthResponse authResponse = authService.registerAdmin(request);
        ApiResponse response = new ApiResponse(true, "Admin registration successful", authResponse);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse> logout() {
        // For JWT-based authentication, logout is typically handled on the client side
        // by removing the token from storage. This endpoint can be used for logging
        // or any server-side cleanup if needed.
        ApiResponse response = new ApiResponse(true, "Logout successful");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/test")
    public ResponseEntity<ApiResponse> test() {
        ApiResponse response = new ApiResponse(true, "DentAssist API is working!");
        return ResponseEntity.ok(response);
    }
    
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty() && !"unknown".equalsIgnoreCase(xForwardedFor)) {
            return xForwardedFor.split(",")[0].trim();
        }
        
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty() && !"unknown".equalsIgnoreCase(xRealIp)) {
            return xRealIp;
        }
        
        return request.getRemoteAddr();
    }
}
