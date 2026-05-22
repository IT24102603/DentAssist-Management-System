package com.dentassist.service;

import com.dentassist.dto.request.TreatmentRecordRequest;
import com.dentassist.dto.response.TreatmentRecordResponse;
import com.dentassist.entity.Patient;

import java.util.List;

public interface TreatmentService {
    TreatmentRecordResponse addOrUpdateTreatment(Long appointmentId, String dentistName,
            Patient patient, String notes, String prescriptions, String scansSummary,
            boolean confirm);

    TreatmentRecordResponse createTreatmentRecord(TreatmentRecordRequest request);

    List<TreatmentRecordResponse> listForPatient(Patient patient);

    List<TreatmentRecordResponse> listForAppointment(String appointmentId);
    
    // New methods for staff access control
    List<TreatmentRecordResponse> getTreatmentsByPatientForNurse(String patientId, String nurseId);
    
    List<TreatmentRecordResponse> getTreatmentsByPatientForDentist(String patientId, String dentistId);
    
    List<TreatmentRecordResponse> getAllTreatmentsAccessibleToNurse(String nurseId);
    
    List<TreatmentRecordResponse> getAllTreatmentsAccessibleToDentist(String dentistId);
}


