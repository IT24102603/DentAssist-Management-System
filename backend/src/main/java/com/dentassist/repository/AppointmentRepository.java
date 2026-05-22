package com.dentassist.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.Appointment;
import com.dentassist.entity.Patient;
import com.dentassist.entity.User;
import com.dentassist.enums.AppointmentStatus;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientOrderByAppointmentDateDescAppointmentTimeDesc(Patient patient);

    long countByPatient(Patient patient);

    List<Appointment> findByPatientAndAppointmentDateGreaterThanEqualOrderByAppointmentDateAscAppointmentTimeAsc(
            Patient patient, java.time.LocalDate fromDate);

    List<Appointment> findTop5ByPatientOrderByAppointmentDateDescAppointmentTimeDesc(
            Patient patient);

    void deleteByPatient(Patient patient);

    List<Appointment> findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate date);

    List<Appointment> findByAssignedDoctorOrderByAppointmentDateAscAppointmentTimeAsc(
            String assignedDoctor);

    List<Appointment> findByAssignedDentistIdOrderByAppointmentDateAscAppointmentTimeAsc(
            String assignedDentistId);

    List<Appointment> findByStatusOrderByAppointmentDateAscAppointmentTimeAsc(AppointmentStatus status);
    
    // Find distinct patients by assigned dentist IDs
    @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.assignedDentistId IN :dentistIds")
    List<User> findDistinctPatientsByAssignedDentistIds(@Param("dentistIds") List<String> dentistIds);
    
    // Find appointments by assigned dentist IDs
    List<Appointment> findByAssignedDentistIdIn(List<String> dentistIds);
    
    // Find dentist IDs assigned to a nurse (simplified - get all dentists for now)
    @Query("SELECT DISTINCT a.assignedDentistId FROM Appointment a WHERE a.assignedDentistId IS NOT NULL")
    List<String> findDentistIdsByNurseId(@Param("nurseId") String nurseId);
    
    // Count appointments by status not in given list
    long countByStatusNotIn(List<AppointmentStatus> statuses);
    
    // Check for time slot conflicts for a dentist
    @Query("SELECT COUNT(a) > 0 FROM Appointment a WHERE a.assignedDentistId = :dentistId " +
           "AND a.appointmentDate = :date AND a.appointmentTime = :time " +
           "AND a.status IN ('CONFIRMED', 'APPROVED') AND a.id != :excludeId")
    boolean hasTimeSlotConflict(@Param("dentistId") String dentistId, 
                               @Param("date") LocalDate date, 
                               @Param("time") java.time.LocalTime time, 
                               @Param("excludeId") Long excludeId);
    
    // Find appointments by dentist, date, and time for conflict checking
    @Query("SELECT a FROM Appointment a WHERE a.assignedDentistId = :dentistId " +
           "AND a.appointmentDate = :date AND a.appointmentTime = :time " +
           "AND a.status IN ('CONFIRMED', 'APPROVED') AND a.id != :excludeId")
    List<Appointment> findTimeSlotConflicts(@Param("dentistId") String dentistId, 
                                          @Param("date") LocalDate date, 
                                          @Param("time") java.time.LocalTime time, 
                                          @Param("excludeId") Long excludeId);
}


