package com.dentassist.dto.response;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class DashboardResponse {
    private UserResponse profile;
    private int totalAppointments;
    private int upcomingCount;
    private int pastCount;
    private int unreadNotifications;
    private NextAppointment nextAppointment;
    private List<AppointmentResponse> recentAppointments;

    public UserResponse getProfile() { return profile; }
    public void setProfile(UserResponse profile) { this.profile = profile; }
    public int getTotalAppointments() { return totalAppointments; }
    public void setTotalAppointments(int totalAppointments) { this.totalAppointments = totalAppointments; }
    public int getUpcomingCount() { return upcomingCount; }
    public void setUpcomingCount(int upcomingCount) { this.upcomingCount = upcomingCount; }
    public int getPastCount() { return pastCount; }
    public void setPastCount(int pastCount) { this.pastCount = pastCount; }
    public int getUnreadNotifications() { return unreadNotifications; }
    public void setUnreadNotifications(int unreadNotifications) { this.unreadNotifications = unreadNotifications; }
    public NextAppointment getNextAppointment() { return nextAppointment; }
    public void setNextAppointment(NextAppointment nextAppointment) { this.nextAppointment = nextAppointment; }
    public List<AppointmentResponse> getRecentAppointments() { return recentAppointments; }
    public void setRecentAppointments(List<AppointmentResponse> recentAppointments) { this.recentAppointments = recentAppointments; }

    public static class NextAppointment {
        private LocalDate date;
        private LocalTime time;
        private String serviceType;
        private String status;

        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }
        public LocalTime getTime() { return time; }
        public void setTime(LocalTime time) { this.time = time; }
        public String getServiceType() { return serviceType; }
        public void setServiceType(String serviceType) { this.serviceType = serviceType; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}


