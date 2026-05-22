package com.dentassist.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.Notification;
import com.dentassist.entity.Patient;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop20ByPatientOrderByCreatedAtDesc(Patient patient);

    long countByPatientAndReadFlagFalse(Patient patient);
}


