package com.dentassist.service;

import com.dentassist.dto.response.LoginStatsResponse;

public interface LoginTrackingService {
    LoginStatsResponse getLoginStatistics();
    void logSuccessfulLogin(String email, String ipAddress, String userAgent);
    void logFailedLogin(String email, String failureReason, String ipAddress, String userAgent);
}

