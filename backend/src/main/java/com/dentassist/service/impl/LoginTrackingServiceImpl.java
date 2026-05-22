package com.dentassist.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.dentassist.dto.response.LoginStatsResponse;
import com.dentassist.entity.LoginLog;
import com.dentassist.entity.User;
import com.dentassist.repository.LoginLogRepository;
import com.dentassist.repository.UserRepository;
import com.dentassist.service.LoginTrackingService;

@Service
public class LoginTrackingServiceImpl implements LoginTrackingService {
    
    @Autowired
    private LoginLogRepository loginLogRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Override
    public LoginStatsResponse getLoginStatistics() {
        // Get total counts
        long totalSuccessful = loginLogRepository.countByStatus(LoginLog.LoginStatus.SUCCESS);
        long totalFailed = loginLogRepository.countByStatus(LoginLog.LoginStatus.FAILED);
        
        // Get today's counts
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        long successfulToday = loginLogRepository.countByStatusAndLoginTimeAfter(LoginLog.LoginStatus.SUCCESS, startOfDay);
        long failedToday = loginLogRepository.countByStatusAndLoginTimeAfter(LoginLog.LoginStatus.FAILED, startOfDay);
        
        // Get recent logins (last 50)
        List<LoginLog> recentLogins = loginLogRepository.findAllOrderByLoginTimeDesc()
            .stream()
            .limit(50)
            .collect(Collectors.toList());
        
        // Convert to response DTOs
        List<LoginStatsResponse.LoginLogResponse> recentLoginsResponse = recentLogins.stream()
            .map(log -> {
                LoginStatsResponse.LoginLogResponse response = new LoginStatsResponse.LoginLogResponse();
                response.setEmail(log.getEmail());
                response.setStatus(log.getStatus().toString());
                response.setLoginTime(log.getLoginTime());
                response.setIpAddress(log.getIpAddress());
                response.setUserAgent(log.getUserAgent());
                response.setFailureReason(log.getFailureReason());
                return response;
            })
            .collect(Collectors.toList());
        
        // Get top users by login count
        List<Object[]> successfulCounts = loginLogRepository.findSuccessfulLoginCountsByUser();
        List<Object[]> failedCounts = loginLogRepository.findFailedLoginCountsByUser();
        
        List<LoginStatsResponse.UserLoginCountResponse> topUsers = successfulCounts.stream()
            .limit(10)
            .map(count -> {
                String email = (String) count[0];
                long successfulCount = (Long) count[1];
                
                // Find failed count for this user
                long failedCount = failedCounts.stream()
                    .filter(fc -> email.equals(fc[0]))
                    .mapToLong(fc -> (Long) fc[1])
                    .findFirst()
                    .orElse(0L);
                
                return new LoginStatsResponse.UserLoginCountResponse(email, successfulCount, failedCount);
            })
            .collect(Collectors.toList());
        
        LoginStatsResponse response = new LoginStatsResponse();
        response.setTotalSuccessfulLogins(totalSuccessful);
        response.setTotalFailedLogins(totalFailed);
        response.setSuccessfulLoginsToday(successfulToday);
        response.setFailedLoginsToday(failedToday);
        response.setRecentLogins(recentLoginsResponse);
        response.setTopUsers(topUsers);
        
        return response;
    }
    
    @Override
    public void logSuccessfulLogin(String email, String ipAddress, String userAgent) {
        User user = userRepository.findByEmail(email).orElse(null);
        
        LoginLog loginLog = new LoginLog();
        loginLog.setUser(user);
        loginLog.setEmail(email);
        loginLog.setStatus(LoginLog.LoginStatus.SUCCESS);
        loginLog.setIpAddress(ipAddress);
        loginLog.setUserAgent(userAgent);
        
        loginLogRepository.save(loginLog);
    }
    
    @Override
    public void logFailedLogin(String email, String failureReason, String ipAddress, String userAgent) {
        User user = userRepository.findByEmail(email).orElse(null);
        
        LoginLog loginLog = new LoginLog();
        loginLog.setUser(user);
        loginLog.setEmail(email);
        loginLog.setStatus(LoginLog.LoginStatus.FAILED);
        loginLog.setFailureReason(failureReason);
        loginLog.setIpAddress(ipAddress);
        loginLog.setUserAgent(userAgent);
        
        loginLogRepository.save(loginLog);
    }
}

