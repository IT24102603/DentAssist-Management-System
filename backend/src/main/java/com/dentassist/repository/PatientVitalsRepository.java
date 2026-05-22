package com.dentassist.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.PatientVitals;

@Repository
public interface PatientVitalsRepository extends JpaRepository<PatientVitals, String> {
    
    Optional<PatientVitals> findByPatientId(String patientId);
    
    Optional<PatientVitals> findByAppointmentId(Long appointmentId);
}