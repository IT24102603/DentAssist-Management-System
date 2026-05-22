package com.dentassist.service;

import java.util.List;
import com.dentassist.dto.response.NotificationResponse;
import com.dentassist.entity.Patient;

public interface NotificationService {
    void notifyPatient(Patient patient, String title, String message, Long appointmentId);

    long getUnreadCount(Patient patient);

    List<NotificationResponse> getRecent(Patient patient);

    void markAllRead(Patient patient);
    
    void markAsRead(Long notificationId, Patient patient);
}


