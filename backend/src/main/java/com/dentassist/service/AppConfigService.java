package com.dentassist.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Singleton Service for Application Configuration
 * Manages centralized configuration values and application settings
 */
@Service
public class AppConfigService {
    
    private static AppConfigService instance;
    
    @Value("${app.jwt.secret}")
    private String jwtSecret;
    
    @Value("${app.jwt.expiration}")
    private Long jwtExpiration;
    
    @Value("${server.port}")
    private int serverPort;
    
    private boolean systemMaintenanceMode = false;
    private String clinicName = "DentAssist Clinic";
    
    // Private constructor to prevent instantiation
    private AppConfigService() {
        if (instance == null) {
            instance = this;
        }
    }
    
    public static AppConfigService getInstance() {
        if (instance == null) {
            synchronized (AppConfigService.class) {
                if (instance == null) {
                    instance = new AppConfigService();
                }
            }
        }
        return instance;
    }
    
    // Getters
    public String getJwtSecret() {
        return jwtSecret;
    }
    
    public Long getJwtExpiration() {
        return jwtExpiration;
    }
    
    public int getServerPort() {
        return serverPort;
    }
    
    public boolean isSystemMaintenanceMode() {
        return systemMaintenanceMode;
    }
    
    public void setSystemMaintenanceMode(boolean systemMaintenanceMode) {
        this.systemMaintenanceMode = systemMaintenanceMode;
    }
    
    public String getClinicName() {
        return clinicName;
    }
    
    public void setClinicName(String clinicName) {
        this.clinicName = clinicName;
    }
}

