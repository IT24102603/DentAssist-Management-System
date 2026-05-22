package com.dentassist.service;

import java.util.List;
import org.springframework.security.core.userdetails.UserDetailsService;
import com.dentassist.dto.response.UserResponse;

public interface UserService extends UserDetailsService {
    List<UserResponse> getAllUsers();
    boolean resetPassword(String userId, String newPassword, String reason);
}
