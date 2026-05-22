package com.dentassist.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.dentassist.dto.response.StaffMemberResponse;
import com.dentassist.entity.AdminUser;
import com.dentassist.entity.DentistNurseAssignment;
import com.dentassist.entity.Patient;
import com.dentassist.entity.User;
import com.dentassist.enums.Role;
import com.dentassist.repository.AdminUserRepository;
import com.dentassist.repository.DentistNurseAssignmentRepository;
import com.dentassist.repository.UserRepository;
import com.dentassist.service.StaffManagementService;

@Service
@Transactional
public class StaffManagementServiceImpl implements StaffManagementService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private DentistNurseAssignmentRepository assignmentRepository;

    @Override
    public List<StaffMemberResponse> getAllDentists() {
        List<AdminUser> dentists = adminUserRepository.findByRoleAndIsActiveTrue(Role.DENTIST);
        return dentists.stream()
                .map(this::convertToStaffMemberResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StaffMemberResponse> getAllNurses() {
        List<AdminUser> nurses = adminUserRepository.findByRoleAndIsActiveTrue(Role.NURSE);
        return nurses.stream()
                .map(this::convertToStaffMemberResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void assignNurseToDentist(String dentistId, String nurseId, String assignedById) {
        AdminUser dentist = adminUserRepository.findById(dentistId)
                .orElseThrow(() -> new IllegalArgumentException("Dentist not found"));
        AdminUser nurse = adminUserRepository.findById(nurseId)
                .orElseThrow(() -> new IllegalArgumentException("Nurse not found"));
        AdminUser assignedBy = adminUserRepository.findById(assignedById)
                .orElseThrow(() -> new IllegalArgumentException("Assigner not found"));

        // Validate roles
        if (dentist.getRole() != Role.DENTIST) {
            throw new IllegalArgumentException("User is not a dentist");
        }
        if (nurse.getRole() != Role.NURSE) {
            throw new IllegalArgumentException("User is not a nurse");
        }
        if (assignedBy.getRole() != Role.CLINIC_MANAGER) {
            throw new IllegalArgumentException("Only clinic managers can assign staff");
        }

        // Check if assignment already exists
        if (assignmentRepository.existsByDentistAndNurseAndIsActiveTrue(dentist, nurse)) {
            throw new IllegalArgumentException("This nurse is already assigned to this dentist");
        }

        // Create new assignment
        DentistNurseAssignment assignment = new DentistNurseAssignment(dentist, nurse, assignedBy);
        assignmentRepository.save(assignment);
    }

    @Override
    public void removeAssignment(String dentistId, String nurseId) {
        AdminUser dentist = adminUserRepository.findById(dentistId)
                .orElseThrow(() -> new IllegalArgumentException("Dentist not found"));
        AdminUser nurse = adminUserRepository.findById(nurseId)
                .orElseThrow(() -> new IllegalArgumentException("Nurse not found"));

        DentistNurseAssignment assignment = assignmentRepository
                .findByDentistAndNurseAndIsActiveTrue(dentist, nurse)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        assignment.setIsActive(false);
        assignmentRepository.save(assignment);
    }

    @Override
    public List<StaffMemberResponse> getNursesForDentist(String dentistId) {
        AdminUser dentist = adminUserRepository.findById(dentistId)
                .orElseThrow(() -> new IllegalArgumentException("Dentist not found"));

        List<User> nurses = assignmentRepository.findNursesByDentist(dentist);
        return nurses.stream()
                .map(this::convertToStaffMemberResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StaffMemberResponse> getDentistsForNurse(String nurseId) {
        AdminUser nurse = adminUserRepository.findById(nurseId)
                .orElseThrow(() -> new IllegalArgumentException("Nurse not found"));

        List<User> dentists = assignmentRepository.findDentistsByNurse(nurse);
        return dentists.stream()
                .map(this::convertToStaffMemberResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StaffMemberResponse> getAllAssignments() {
        List<DentistNurseAssignment> assignments = assignmentRepository.findByIsActiveTrueOrderByCreatedAtDesc();
        List<StaffMemberResponse> result = new ArrayList<>();

        for (DentistNurseAssignment assignment : assignments) {
            StaffMemberResponse dentistResponse = convertToStaffMemberResponse(assignment.getDentist());
            StaffMemberResponse nurseResponse = convertToStaffMemberResponse(assignment.getNurse());
            
            // Add assignment info
            dentistResponse.getAssignedToNames().add(getFullName(assignment.getNurse()));
            nurseResponse.getAssignedToNames().add(getFullName(assignment.getDentist()));
            
            result.add(dentistResponse);
            result.add(nurseResponse);
        }

        return result;
    }

    @Override
    public boolean isNurseAssignedToDentist(String dentistId, String nurseId) {
        AdminUser dentist = adminUserRepository.findById(dentistId).orElse(null);
        AdminUser nurse = adminUserRepository.findById(nurseId).orElse(null);
        
        if (dentist == null || nurse == null) {
            return false;
        }
        
        return assignmentRepository.existsByDentistAndNurseAndIsActiveTrue(dentist, nurse);
    }

    @Override
    public List<User> getPatientsAccessibleToNurse(String nurseId) {
        AdminUser nurse = adminUserRepository.findById(nurseId)
                .orElseThrow(() -> new IllegalArgumentException("Nurse not found"));

        // Get all dentists assigned to this nurse
        // List<User> assignedDentists = assignmentRepository.findDentistsByNurse(nurse);
        
        // For now, return all patients (in a real system, you'd filter by dentist's patients)
        // This would require a patient-dentist relationship table
        return userRepository.findByRoleAndIsActiveTrue(Role.PATIENT);
    }

    private StaffMemberResponse convertToStaffMemberResponse(User user) {
        StaffMemberResponse response = new StaffMemberResponse();
        response.setId(user.getId());
        response.setRole(user.getRole().name());
        response.setActive(user.getIsActive());
        response.setCreatedAt(user.getCreatedAt());
        response.setAssignedToIds(new ArrayList<>());
        response.setAssignedToNames(new ArrayList<>());

        if (user instanceof AdminUser) {
            AdminUser adminUser = (AdminUser) user;
            response.setFirstName(adminUser.getFirstName());
            response.setLastName(adminUser.getLastName());
            response.setEmail(adminUser.getEmail());
            response.setPhoneNumber(adminUser.getPhoneNumber());
        } else if (user instanceof Patient) {
            Patient patient = (Patient) user;
            response.setFirstName(patient.getFirstName());
            response.setLastName(patient.getLastName());
            response.setEmail(patient.getEmail());
            response.setPhoneNumber(patient.getPhoneNumber());
        }

        return response;
    }
    
    private StaffMemberResponse convertToStaffMemberResponse(AdminUser adminUser) {
        StaffMemberResponse response = new StaffMemberResponse();
        response.setId(adminUser.getId());
        response.setRole(adminUser.getRole().name());
        response.setActive(adminUser.getIsActive());
        response.setCreatedAt(adminUser.getCreatedAt());
        response.setFirstName(adminUser.getFirstName());
        response.setLastName(adminUser.getLastName());
        response.setEmail(adminUser.getEmail());
        response.setPhoneNumber(adminUser.getPhoneNumber());
        response.setAssignedToIds(new ArrayList<>());
        response.setAssignedToNames(new ArrayList<>());

        return response;
    }

    private String getFullName(User user) {
        if (user instanceof AdminUser) {
            AdminUser adminUser = (AdminUser) user;
            return adminUser.getFirstName() + " " + adminUser.getLastName();
        } else if (user instanceof Patient) {
            Patient patient = (Patient) user;
            return patient.getFirstName() + " " + patient.getLastName();
        }
        return user.getEmail();
    }
}