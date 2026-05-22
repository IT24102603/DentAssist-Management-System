package com.dentassist.service;

import java.util.List;
import com.dentassist.dto.request.AppointmentRequest;
import com.dentassist.dto.response.AppointmentResponse;
import com.dentassist.dto.response.AppointmentReportResponse;
import com.dentassist.entity.Patient;
import com.dentassist.enums.AppointmentStatus;

public interface AppointmentService {
    AppointmentResponse createPublicAppointment(AppointmentRequest request);

    AppointmentResponse createPatientAppointment(Patient patient, AppointmentRequest request);

    List<AppointmentResponse> getMyAppointments(Patient patient);

    AppointmentResponse updateMyAppointment(Patient patient, Long id, AppointmentRequest request);

    void deleteMyAppointment(Patient patient, Long id);

    List<AppointmentResponse> getAllAppointments();

    List<AppointmentResponse> getAppointmentsByDate(java.time.LocalDate date);

    AppointmentResponse approveTime(Long id, boolean approved);

    AppointmentResponse approveDoctor(Long id, boolean approved);

    AppointmentResponse assignDoctor(Long id, String doctorName);

    // New operations
    AppointmentResponse cancelMyAppointment(Patient patient, Long id, String reason);

    AppointmentResponse rejectAppointment(Long id, String reason);

    List<AppointmentResponse> getAppointmentsForDoctor(String doctorName);

    List<AppointmentResponse> getAppointmentsForDentist(String dentistId);

    AppointmentResponse assignDentist(Long id, String dentistId, String doctorName);

    // Enhanced appointment management methods
    AppointmentResponse updateDentistAssignment(Long id, String newDentistId, String newDoctorName);

    List<AppointmentResponse> getPendingAppointments();

    AppointmentResponse confirmAppointment(Long id, String dentistId);

    // Get comprehensive appointment report with all data
    AppointmentReportResponse getAppointmentReport(Long appointmentId);

    // Get all appointment reports for clinic manager
    List<AppointmentReportResponse> getAllAppointmentReports();

    // Get appointment reports by status
    List<AppointmentReportResponse> getAppointmentReportsByStatus(AppointmentStatus status);
}


