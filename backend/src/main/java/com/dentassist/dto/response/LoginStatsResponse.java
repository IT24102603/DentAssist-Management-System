package com.dentassist.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public class LoginStatsResponse {
    private long totalSuccessfulLogins;
    private long totalFailedLogins;
    private long successfulLoginsToday;
    private long failedLoginsToday;
    private List<LoginLogResponse> recentLogins;
    private List<UserLoginCountResponse> topUsers;
    
    // Constructors
    public LoginStatsResponse() {}
    
    public LoginStatsResponse(long totalSuccessfulLogins, long totalFailedLogins, 
                             long successfulLoginsToday, long failedLoginsToday) {
        this.totalSuccessfulLogins = totalSuccessfulLogins;
        this.totalFailedLogins = totalFailedLogins;
        this.successfulLoginsToday = successfulLoginsToday;
        this.failedLoginsToday = failedLoginsToday;
    }
    
    // Getters and Setters
    public long getTotalSuccessfulLogins() {
        return totalSuccessfulLogins;
    }
    
    public void setTotalSuccessfulLogins(long totalSuccessfulLogins) {
        this.totalSuccessfulLogins = totalSuccessfulLogins;
    }
    
    public long getTotalFailedLogins() {
        return totalFailedLogins;
    }
    
    public void setTotalFailedLogins(long totalFailedLogins) {
        this.totalFailedLogins = totalFailedLogins;
    }
    
    public long getSuccessfulLoginsToday() {
        return successfulLoginsToday;
    }
    
    public void setSuccessfulLoginsToday(long successfulLoginsToday) {
        this.successfulLoginsToday = successfulLoginsToday;
    }
    
    public long getFailedLoginsToday() {
        return failedLoginsToday;
    }
    
    public void setFailedLoginsToday(long failedLoginsToday) {
        this.failedLoginsToday = failedLoginsToday;
    }
    
    public List<LoginLogResponse> getRecentLogins() {
        return recentLogins;
    }
    
    public void setRecentLogins(List<LoginLogResponse> recentLogins) {
        this.recentLogins = recentLogins;
    }
    
    public List<UserLoginCountResponse> getTopUsers() {
        return topUsers;
    }
    
    public void setTopUsers(List<UserLoginCountResponse> topUsers) {
        this.topUsers = topUsers;
    }
    
    public static class LoginLogResponse {
        private String email;
        private String status;
        private LocalDateTime loginTime;
        private String ipAddress;
        private String userAgent;
        private String failureReason;
        
        // Constructors
        public LoginLogResponse() {}
        
        public LoginLogResponse(String email, String status, LocalDateTime loginTime) {
            this.email = email;
            this.status = status;
            this.loginTime = loginTime;
        }
        
        // Getters and Setters
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public String getStatus() {
            return status;
        }
        
        public void setStatus(String status) {
            this.status = status;
        }
        
        public LocalDateTime getLoginTime() {
            return loginTime;
        }
        
        public void setLoginTime(LocalDateTime loginTime) {
            this.loginTime = loginTime;
        }
        
        public String getIpAddress() {
            return ipAddress;
        }
        
        public void setIpAddress(String ipAddress) {
            this.ipAddress = ipAddress;
        }
        
        public String getUserAgent() {
            return userAgent;
        }
        
        public void setUserAgent(String userAgent) {
            this.userAgent = userAgent;
        }
        
        public String getFailureReason() {
            return failureReason;
        }
        
        public void setFailureReason(String failureReason) {
            this.failureReason = failureReason;
        }
    }
    
    public static class UserLoginCountResponse {
        private String email;
        private long successfulCount;
        private long failedCount;
        
        // Constructors
        public UserLoginCountResponse() {}
        
        public UserLoginCountResponse(String email, long successfulCount, long failedCount) {
            this.email = email;
            this.successfulCount = successfulCount;
            this.failedCount = failedCount;
        }
        
        // Getters and Setters
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public long getSuccessfulCount() {
            return successfulCount;
        }
        
        public void setSuccessfulCount(long successfulCount) {
            this.successfulCount = successfulCount;
        }
        
        public long getFailedCount() {
            return failedCount;
        }
        
        public void setFailedCount(long failedCount) {
            this.failedCount = failedCount;
        }
    }
}

