package com.dentassist.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.AdminUser;
import com.dentassist.enums.Role;

@Repository
public interface AdminUserRepository extends JpaRepository<AdminUser, String> {
    Optional<AdminUser> findByEmail(String email);

    Boolean existsByEmail(String email);

    List<AdminUser> findByRole(Role role);
    
    List<AdminUser> findByRoleAndIsActiveTrue(Role role);

    Optional<AdminUser> findById(String id);

    boolean existsById(String id);
}
