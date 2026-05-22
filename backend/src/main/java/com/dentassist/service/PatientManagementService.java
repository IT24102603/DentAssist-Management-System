package com.dentassist.service;

import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;
import com.dentassist.dto.request.PatientVitalsRequest;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.dto.response.PatientFileResponse;
import com.dentassist.dto.response.UserResponse;

public interface PatientManagementService {
    
    UserResponse getPatientDetails(String patientId);
    
    List<UserResponse> getDentistPatients(String dentistId);
    
    void updatePatientVitals(String patientId, PatientVitalsRequest vitalsRequest);
    
    PatientVitalsRequest getPatientVitals(String patientId);
    
    PatientVitalsRequest getPatientVitalsByAppointment(Long appointmentId);
    
    List<PatientVitalsRequest> getNurseVitalsForDentist(String dentistId);
    
    List<PatientFileResponse> getFilesByAppointment(Long appointmentId);

    List<PatientFileResponse> getFilesByPatient(String patientId);
    
    String uploadPatientFile(String patientId, MultipartFile file, String uploadedBy);
    
    String uploadPatientFile(String patientId, MultipartFile file, String uploadedBy, Long appointmentId);
    
    List<AppointmentResponse> getNurseAppointments(String nurseId);
    
    List<AppointmentResponse> getPatientAppointments(String patientId);
    
    Resource getFileAsResource(Long fileId);
}