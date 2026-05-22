package com.dentassist.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.LoginLog;
import com.dentassist.entity.User;

@Repository
public interface LoginLogRepository extends JpaRepository<LoginLog, Long> {
    
    List<LoginLog> findByUserOrderByLoginTimeDesc(User user);
    
    List<LoginLog> findByEmailOrderByLoginTimeDesc(String email);
    
    List<LoginLog> findByStatusOrderByLoginTimeDesc(LoginLog.LoginStatus status);
    
    @Query("SELECT COUNT(l) FROM LoginLog l WHERE l.status = :status")
    long countByStatus(@Param("status") LoginLog.LoginStatus status);
    
    @Query("SELECT COUNT(l) FROM LoginLog l WHERE l.status = :status AND l.loginTime >= :fromDate")
    long countByStatusAndLoginTimeAfter(@Param("status") LoginLog.LoginStatus status, @Param("fromDate") LocalDateTime fromDate);
    
    @Query("SELECT l FROM LoginLog l ORDER BY l.loginTime DESC")
    List<LoginLog> findAllOrderByLoginTimeDesc();
    
    @Query("SELECT l FROM LoginLog l WHERE l.loginTime >= :fromDate ORDER BY l.loginTime DESC")
    List<LoginLog> findByLoginTimeAfterOrderByLoginTimeDesc(@Param("fromDate") LocalDateTime fromDate);
    
    @Query("SELECT l.user.email, COUNT(l) FROM LoginLog l WHERE l.status = 'SUCCESS' GROUP BY l.user.email ORDER BY COUNT(l) DESC")
    List<Object[]> findSuccessfulLoginCountsByUser();
    
    @Query("SELECT l.user.email, COUNT(l) FROM LoginLog l WHERE l.status = 'FAILED' GROUP BY l.user.email ORDER BY COUNT(l) DESC")
    List<Object[]> findFailedLoginCountsByUser();
}

