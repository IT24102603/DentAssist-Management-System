package com.dentassist.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.ErrorReport;
import com.dentassist.entity.User;

@Repository
public interface ErrorReportRepository extends JpaRepository<ErrorReport, Long> {
    
    List<ErrorReport> findByReportedByOrderByReportedAtDesc(User reportedBy);
    
    List<ErrorReport> findByAssignedToOrderByReportedAtDesc(User assignedTo);
    
    List<ErrorReport> findByStatusOrderByReportedAtDesc(ErrorReport.ErrorStatus status);
    
    List<ErrorReport> findBySeverityOrderByReportedAtDesc(ErrorReport.ErrorSeverity severity);
    
    @Query("SELECT e FROM ErrorReport e ORDER BY e.reportedAt DESC")
    List<ErrorReport> findAllOrderByReportedAtDesc();
    
    @Query("SELECT COUNT(e) FROM ErrorReport e WHERE e.status = :status")
    long countByStatus(@Param("status") ErrorReport.ErrorStatus status);
    
    @Query("SELECT COUNT(e) FROM ErrorReport e WHERE e.severity = :severity")
    long countBySeverity(@Param("severity") ErrorReport.ErrorSeverity severity);
    
    @Query("SELECT COUNT(e) FROM ErrorReport e WHERE e.reportedBy.role = :role")
    long countByReporterRole(@Param("role") com.dentassist.enums.Role role);
    
    @Query("SELECT e FROM ErrorReport e WHERE e.status IN ('PENDING', 'IN_PROGRESS') ORDER BY e.severity DESC, e.reportedAt ASC")
    List<ErrorReport> findActiveReportsOrderByPriority();
    
    @Query("SELECT e FROM ErrorReport e WHERE e.severity = 'CRITICAL' AND e.status IN ('PENDING', 'IN_PROGRESS') ORDER BY e.reportedAt ASC")
    List<ErrorReport> findCriticalActiveReports();
}

