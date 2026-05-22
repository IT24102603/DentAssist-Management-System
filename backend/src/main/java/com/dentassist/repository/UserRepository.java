package com.dentassist.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.dentassist.entity.User;
import com.dentassist.enums.Role;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByEmail(String email);

    Boolean existsByEmail(String email);
    
    List<User> findByRoleAndIsActiveTrue(Role role);
    
    List<User> findByRole(Role role);
}
