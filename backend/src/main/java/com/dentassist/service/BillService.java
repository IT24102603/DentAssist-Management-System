package com.dentassist.service;

import com.dentassist.dto.request.BillRequest;
import com.dentassist.dto.response.BillResponse;

import java.util.List;

public interface BillService {
    List<BillResponse> getAllBills();
    BillResponse createBill(BillRequest billRequest);
    BillResponse updateBill(Long billId, BillRequest billRequest);
    BillResponse confirmBill(Long billId);
    BillResponse getBillById(Long billId);
    List<BillResponse> getBillsByAppointmentId(Long appointmentId);
    List<BillResponse> getBillsByPatientId(String patientId);
    BillResponse autoGenerateBillForAppointment(Long appointmentId);
    BillResponse addAdditionalCharges(Long billId, java.math.BigDecimal additionalCharges, String notes);
    BillResponse markBillAsPaid(Long billId);
    List<Object> getDailySales();
    List<BillResponse> getDailyBills(String date);
    List<BillResponse> getMonthlyBills(String month);
    byte[] generateMonthlyBillsPDF(String month);
}
