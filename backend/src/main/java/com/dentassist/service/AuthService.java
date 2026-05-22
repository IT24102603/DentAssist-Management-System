package com.dentassist.service;

import com.dentassist.dto.request.AdminRegisterRequest;
import com.dentassist.dto.request.LoginRequest;
import com.dentassist.dto.request.PatientRegisterRequest;
import com.dentassist.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse registerPatient(PatientRegisterRequest request);
    AuthResponse registerAdmin(AdminRegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse adminLogin(LoginRequest request);
}