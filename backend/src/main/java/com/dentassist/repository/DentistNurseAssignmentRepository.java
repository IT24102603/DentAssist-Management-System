package com.dentassist.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.DentistNurseAssignment;
import com.dentassist.entity.User;

@Repository
public interface DentistNurseAssignmentRepository extends JpaRepository<DentistNurseAssignment, Long> {
    
    // Find all active assignments for a specific dentist
    List<DentistNurseAssignment> findByDentistAndIsActiveTrue(User dentist);
    
    // Find all active assignments for a specific nurse
    List<DentistNurseAssignment> findByNurseAndIsActiveTrue(User nurse);
    
    // Find specific assignment between dentist and nurse
    Optional<DentistNurseAssignment> findByDentistAndNurseAndIsActiveTrue(User dentist, User nurse);
    
    // Find all active assignments
    List<DentistNurseAssignment> findByIsActiveTrueOrderByCreatedAtDesc();
    
    // Check if a dentist-nurse assignment exists
    boolean existsByDentistAndNurseAndIsActiveTrue(User dentist, User nurse);
    
    // Find all dentists assigned to a nurse
    @Query("SELECT DISTINCT a.dentist FROM DentistNurseAssignment a WHERE a.nurse = :nurse AND a.isActive = true")
    List<User> findDentistsByNurse(@Param("nurse") User nurse);
    
    // Find all nurses assigned to a dentist
    @Query("SELECT DISTINCT a.nurse FROM DentistNurseAssignment a WHERE a.dentist = :dentist AND a.isActive = true")
    List<User> findNursesByDentist(@Param("dentist") User dentist);
    
    // Find all assignments made by a specific clinical manager
    List<DentistNurseAssignment> findByAssignedByAndIsActiveTrueOrderByCreatedAtDesc(User assignedBy);
}