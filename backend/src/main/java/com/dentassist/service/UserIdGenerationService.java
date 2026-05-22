package com.dentassist.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.dentassist.enums.Role;
import com.dentassist.repository.AdminUserRepository;
import com.dentassist.repository.PatientRepository;

@Service
public class UserIdGenerationService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AdminUserRepository adminUserRepository;

    /**
     * Generates a custom user ID based on role Patients: P001, P002, P003, etc. Dentists: D001,
     * D002, D003, etc. Receptionists: R001, R002, R003, etc. Nurses: N001, N002, N003, etc.
     * Clinic Managers: C001, C002, C003, etc. IT Support: I001, I002, I003, etc.
     */
    public String generateUserId(Role role) {
        String prefix = getRolePrefix(role);
        int nextNumber = getNextNumberForRole(role);
        return String.format("%s%03d", prefix, nextNumber);
    }

    private String getRolePrefix(Role role) {
        return switch (role) {
            case PATIENT -> "P";
            case DENTIST -> "D";
            case RECEPTIONIST -> "R";
            case NURSE -> "N";
            case CLINIC_MANAGER -> "C";
            case IT_SUPPORT -> "I";
        };
    }

    private int getNextNumberForRole(Role role) {
        return switch (role) {
            case PATIENT -> getNextPatientNumber();
            case DENTIST, RECEPTIONIST, NURSE, CLINIC_MANAGER, IT_SUPPORT -> getNextAdminNumber(
                    role);
        };
    }

    private int getNextPatientNumber() {
        // Get the highest existing patient number
        int maxNumber = patientRepository.findAll().stream().mapToInt(patient -> {
            String userId = patient.getId();
            if (userId != null && userId.startsWith("P") && userId.length() == 4) {
                try {
                    return Integer.parseInt(userId.substring(1));
                } catch (NumberFormatException e) {
                    return 0;
                }
            }
            return 0;
        }).max().orElse(0);

        return maxNumber + 1;
    }

    private int getNextAdminNumber(Role role) {
        String prefix = getRolePrefix(role);

        // Get the highest existing admin number for this role
        int maxNumber = adminUserRepository.findByRole(role).stream().mapToInt(admin -> {
            String userId = admin.getId();
            if (userId != null && userId.startsWith(prefix) && userId.length() == 4) {
                try {
                    return Integer.parseInt(userId.substring(1));
                } catch (NumberFormatException e) {
                    return 0;
                }
            }
            return 0;
        }).max().orElse(0);

        return maxNumber + 1;
    }

    /**
     * Validates if a user ID is valid for the given role
     */
    public boolean isValidUserId(String userId, Role role) {
        if (userId == null || userId.length() != 4) {
            return false;
        }

        String expectedPrefix = getRolePrefix(role);
        if (!userId.startsWith(expectedPrefix)) {
            return false;
        }

        try {
            Integer.parseInt(userId.substring(1));
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    /**
     * Checks if a user ID already exists
     */
    public boolean userIdExists(String userId) {
        if (userId == null || userId.length() != 4) {
            return false;
        }

        String prefix = userId.substring(0, 1);
        Role role = getRoleFromPrefix(prefix);

        if (role == null) {
            return false;
        }

        return switch (role) {
            case PATIENT -> patientRepository.existsById(userId);
            case DENTIST, RECEPTIONIST, NURSE, CLINIC_MANAGER, IT_SUPPORT -> adminUserRepository
                    .existsById(userId);
        };
    }

    private Role getRoleFromPrefix(String prefix) {
        return switch (prefix) {
            case "P" -> Role.PATIENT;
            case "D" -> Role.DENTIST;
            case "R" -> Role.RECEPTIONIST;
            case "N" -> Role.NURSE;
            case "C" -> Role.CLINIC_MANAGER;
            case "I" -> Role.IT_SUPPORT;
            default -> null;
        };
    }
}
