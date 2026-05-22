package com.dentassist.service;

import java.util.List;
import com.dentassist.dto.response.StaffMemberResponse;
import com.dentassist.entity.User;

public interface StaffManagementService {
    
    // Get all dentists in the system
    List<StaffMemberResponse> getAllDentists();
    
    // Get all nurses in the system
    List<StaffMemberResponse> getAllNurses();
    
    // Assign a nurse to a dentist
    void assignNurseToDentist(String dentistId, String nurseId, String assignedById);
    
    // Remove assignment between nurse and dentist
    void removeAssignment(String dentistId, String nurseId);
    
    // Get all nurses assigned to a specific dentist
    List<StaffMemberResponse> getNursesForDentist(String dentistId);
    
    // Get all dentists assigned to a specific nurse
    List<StaffMemberResponse> getDentistsForNurse(String nurseId);
    
    // Get all active assignments
    List<StaffMemberResponse> getAllAssignments();
    
    // Check if a nurse is assigned to a dentist
    boolean isNurseAssignedToDentist(String dentistId, String nurseId);
    
    // Get patients accessible to a nurse (through assigned dentists)
    List<User> getPatientsAccessibleToNurse(String nurseId);
}