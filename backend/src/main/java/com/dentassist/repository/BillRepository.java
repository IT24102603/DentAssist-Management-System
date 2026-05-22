package com.dentassist.repository;

import com.dentassist.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByAppointmentId(Long appointmentId);
    List<Bill> findByPatientId(String patientId);
    List<Bill> findByConfirmed(Boolean confirmed);
    List<Bill> findAllByOrderByCreatedAtDesc();
    List<Bill> findByPaidTrueAndCreatedAtAfter(LocalDateTime date);
    List<Bill> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
}
