package com.dentassist.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.entity.User;
import com.dentassist.repository.UserRepository;
import com.dentassist.security.UserPrincipal;
import com.dentassist.service.UserService;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email).orElseThrow(
                () -> new UsernameNotFoundException("User not found with email: " + email));

        return new UserPrincipal(user);
    }
    
    @Override
    public List<UserResponse> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream()
            .map(this::convertToUserResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    @Transactional
    public boolean resetPassword(String userId, String newPassword, String reason) {
        try {
            User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Encrypt the new password
            String encodedPassword = passwordEncoder.encode(newPassword);
            user.setPassword(encodedPassword);
            
            userRepository.save(user);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
    
    private UserResponse convertToUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());
        response.setIsActive(user.getIsActive());
        response.setCreatedAt(user.getCreatedAt());
        
        // Set profile-specific information if available
        if (user instanceof com.dentassist.entity.Patient) {
            com.dentassist.entity.Patient patient = (com.dentassist.entity.Patient) user;
            response.setFirstName(patient.getFirstName());
            response.setLastName(patient.getLastName());
            response.setPhoneNumber(patient.getPhoneNumber());
            response.setDateOfBirth(patient.getDateOfBirth());
            response.setProfileImageDataUrl(patient.getProfileImageDataUrl());
        } else if (user instanceof com.dentassist.entity.AdminUser) {
            com.dentassist.entity.AdminUser adminUser = (com.dentassist.entity.AdminUser) user;
            response.setFirstName(adminUser.getFirstName());
            response.setLastName(adminUser.getLastName());
            response.setPhoneNumber(adminUser.getPhoneNumber());
            response.setDateOfBirth(adminUser.getDateOfBirth());
            response.setProfileImageDataUrl(adminUser.getProfileImageDataUrl());
        }
        
        return response;
    }
}
