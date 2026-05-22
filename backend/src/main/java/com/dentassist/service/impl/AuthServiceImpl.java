package com.dentassist.service.impl;

import java.time.LocalDate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.dentassist.dto.request.AdminRegisterRequest;
import com.dentassist.dto.request.LoginRequest;
import com.dentassist.dto.request.PatientRegisterRequest;
import com.dentassist.dto.response.AuthResponse;
import com.dentassist.dto.response.UserResponse;
import com.dentassist.entity.AdminUser;
import com.dentassist.entity.Patient;
import com.dentassist.entity.User;
import com.dentassist.enums.Role;
import com.dentassist.exception.DuplicateEmailException;
import com.dentassist.exception.UserNotFoundException;
import com.dentassist.repository.AdminUserRepository;
import com.dentassist.repository.PatientRepository;
import com.dentassist.repository.UserRepository;
import com.dentassist.security.JwtTokenProvider;
import com.dentassist.service.AuthService;
import com.dentassist.service.UserIdGenerationService;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private UserIdGenerationService userIdGenerationService;

    @Override
    public AuthResponse registerPatient(PatientRegisterRequest request) {
        // Validate passwords match
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match");
        }

        // Check if email exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException("Email already exists");
        }

        // Convert dateOfBirth (String → LocalDate)
        LocalDate dob = null;
        if (request.getDateOfBirth() != null) {
            dob = request.getDateOfBirth();
        }


        // Create patient
        Patient patient = new Patient();
        patient.setFirstName(request.getFirstName());
        patient.setLastName(request.getLastName());
        patient.setEmail(request.getEmail());
        patient.setPhoneNumber(request.getPhoneNumber());
        patient.setDateOfBirth(dob);
        patient.setPassword(passwordEncoder.encode(request.getPassword()));
        patient.setRole(Role.PATIENT); // ✅ ensure role is set
        // Assign unique custom ID
        patient.setId(userIdGenerationService.generateUserId(Role.PATIENT));

        Patient savedPatient = patientRepository.save(patient);

        // Generate JWT token
        String token = tokenProvider.generateToken(savedPatient.getEmail());

        // Create user response
        UserResponse userResponse = createUserResponse(savedPatient);

        return new AuthResponse(token, userResponse);
    }

    @Override
    public AuthResponse registerAdmin(AdminRegisterRequest request) {
        // Validate passwords match
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match");
        }

        // Check if email exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException("Email already exists");
        }

        // Create admin user
        AdminUser adminUser = new AdminUser();
        adminUser.setFirstName(request.getFirstName());
        adminUser.setLastName(request.getLastName());
        adminUser.setEmail(request.getEmail());
        adminUser.setPhoneNumber(request.getPhoneNumber());
        adminUser.setDateOfBirth(request.getDateOfBirth());
        adminUser.setRole(request.getRole());
        adminUser.setPassword(passwordEncoder.encode(request.getPassword()));
        // Assign unique custom ID
        adminUser.setId(userIdGenerationService.generateUserId(request.getRole()));

        AdminUser savedAdmin = adminUserRepository.save(adminUser);

        // Generate JWT token
        String token = tokenProvider.generateToken(savedAdmin.getEmail());

        // Create user response
        UserResponse userResponse = createUserResponse(savedAdmin);

        return new AuthResponse(token, userResponse);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UserNotFoundException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UserNotFoundException("Invalid email or password");
        }

        if (!user.getIsActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }

        String token = tokenProvider.generateToken(user.getEmail());
        UserResponse userResponse = createUserResponse(user);

        return new AuthResponse(token, userResponse);
    }

    @Override
    public AuthResponse adminLogin(LoginRequest request) {
        AdminUser adminUser = adminUserRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UserNotFoundException("Invalid admin credentials"));

        if (!passwordEncoder.matches(request.getPassword(), adminUser.getPassword())) {
            throw new UserNotFoundException("Invalid admin credentials");
        }

        if (!adminUser.getIsActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }

        String token = tokenProvider.generateToken(adminUser.getEmail());
        UserResponse userResponse = createUserResponse(adminUser);

        return new AuthResponse(token, userResponse);
    }

    private UserResponse createUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());
        response.setIsActive(user.getIsActive());
        response.setCreatedAt(user.getCreatedAt());

        if (user instanceof Patient) {
            Patient patient = (Patient) user;
            response.setFirstName(patient.getFirstName());
            response.setLastName(patient.getLastName());
            response.setPhoneNumber(patient.getPhoneNumber());
            response.setDateOfBirth(patient.getDateOfBirth());
            response.setProfileImageDataUrl(patient.getProfileImageDataUrl());
            response.setShortCode(patient.getId());
        } else if (user instanceof AdminUser) {
            AdminUser adminUser = (AdminUser) user;
            response.setFirstName(adminUser.getFirstName());
            response.setLastName(adminUser.getLastName());
            response.setPhoneNumber(adminUser.getPhoneNumber());
            response.setDateOfBirth(adminUser.getDateOfBirth());
            response.setProfileImageDataUrl(adminUser.getProfileImageDataUrl());
            response.setShortCode(adminUser.getId());
        }

        return response;
    }
}
