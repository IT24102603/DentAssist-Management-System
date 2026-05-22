package com.dentassist.service.impl;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.dentassist.dto.response.NotificationResponse;
import com.dentassist.entity.Notification;
import com.dentassist.entity.Patient;
import com.dentassist.repository.NotificationRepository;
import com.dentassist.service.NotificationService;

@Service
@Transactional
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Override
    public void notifyPatient(Patient patient, String title, String message, Long appointmentId) {
        if (patient == null)
            return;
        Notification n = new Notification();
        n.setPatient(patient);
        n.setTitle(title);
        n.setMessage(message);
        n.setAppointmentId(appointmentId);
        notificationRepository.save(n);
    }

    @Override
    public long getUnreadCount(Patient patient) {
        return notificationRepository.countByPatientAndReadFlagFalse(patient);
    }

    @Override
    public List<NotificationResponse> getRecent(Patient patient) {
        return notificationRepository.findTop20ByPatientOrderByCreatedAtDesc(patient).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public void markAllRead(Patient patient) {
        List<Notification> list =
                notificationRepository.findTop20ByPatientOrderByCreatedAtDesc(patient);
        for (Notification n : list) {
            n.setReadFlag(true);
        }
        notificationRepository.saveAll(list);
    }

    @Override
    public void markAsRead(Long notificationId, Patient patient) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        
        // Verify the notification belongs to the patient
        if (!notification.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("Unauthorized to mark this notification as read");
        }
        
        notification.setReadFlag(true);
        notificationRepository.save(notification);
    }

    private NotificationResponse toResponse(Notification n) {
        NotificationResponse r = new NotificationResponse();
        r.setId(n.getId());
        r.setTitle(n.getTitle());
        r.setMessage(n.getMessage());
        r.setAppointmentId(n.getAppointmentId());
        r.setRead(n.isReadFlag());
        r.setCreatedAt(n.getCreatedAt());
        return r;
    }
}


