package com.dentassist.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.PatientFile;

@Repository
public interface PatientFileRepository extends JpaRepository<PatientFile, Long> {
    
    List<PatientFile> findByPatientIdOrderByCreatedAtDesc(String patientId);
    
    List<PatientFile> findByAppointmentIdOrderByCreatedAtDesc(Long appointmentId);
    
    List<PatientFile> findByUploadedByOrderByCreatedAtDesc(String uploadedBy);
}
