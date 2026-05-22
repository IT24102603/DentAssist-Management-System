package com.dentassist.controller;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.entity.AdminUser;
import com.dentassist.enums.Role;
import com.dentassist.repository.AdminUserRepository;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "http://localhost:3000")
public class PublicController {

    @Autowired
    private AdminUserRepository adminUserRepository;

    @GetMapping("/doctors")
    public ResponseEntity<ApiResponse> listDoctors() {
        List<AdminUser> doctors = adminUserRepository.findByRole(Role.DENTIST);
        List<UserResponse> result =
                doctors.stream().map(this::toUserResponse).collect(Collectors.toList());
        return ResponseEntity.ok(new ApiResponse(true, "Doctors fetched", result));
    }

    private UserResponse toUserResponse(AdminUser user) {
        UserResponse r = new UserResponse();
        r.setId(user.getId());
        r.setEmail(user.getEmail());
        r.setFirstName(user.getFirstName());
        r.setLastName(user.getLastName());
        r.setPhoneNumber(user.getPhoneNumber());
        r.setDateOfBirth(user.getDateOfBirth());
        r.setRole(user.getRole());
        r.setIsActive(user.getIsActive());
        r.setCreatedAt(user.getCreatedAt());
        r.setProfileImageDataUrl(user.getProfileImageDataUrl());
        r.setShortCode(user.getId());
        return r;
    }
}
