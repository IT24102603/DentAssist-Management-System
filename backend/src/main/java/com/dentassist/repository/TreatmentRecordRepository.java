package com.dentassist.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.Patient;
import com.dentassist.entity.TreatmentRecord;

@Repository
public interface TreatmentRecordRepository extends JpaRepository<TreatmentRecord, Long> {
    List<TreatmentRecord> findByPatientOrderByCreatedAtDesc(Patient patient);
    
    List<TreatmentRecord> findByDentistIdInOrderByCreatedAtDesc(List<String> dentistIds);
    
    List<TreatmentRecord> findByAppointmentIdOrderByCreatedAtDesc(String appointmentId);
    
    List<TreatmentRecord> findAllByOrderByCreatedAtDesc();
}


