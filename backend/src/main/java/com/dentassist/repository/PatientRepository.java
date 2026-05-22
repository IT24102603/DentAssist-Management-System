package com.dentassist.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.Patient;

@Repository
public interface PatientRepository extends JpaRepository<Patient, String> {
    Optional<Patient> findByEmail(String email);

    Boolean existsByEmail(String email);

    Optional<Patient> findById(String id);

    boolean existsById(String id);
}
