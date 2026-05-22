package com.dentassist.service.impl;

import com.dentassist.dto.request.BillRequest;
import com.dentassist.dto.response.BillResponse;
import com.dentassist.entity.Appointment;
import com.dentassist.entity.Bill;
import com.dentassist.entity.TreatmentRecord;
import com.dentassist.repository.AppointmentRepository;
import com.dentassist.repository.BillRepository;
import com.dentassist.repository.TreatmentRecordRepository;
import com.dentassist.service.BillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BillServiceImpl implements BillService {

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private TreatmentRecordRepository treatmentRecordRepository;

    // Service pricing in Sri Lankan Rupees (LKR)
    private static final Map<String, BigDecimal> SERVICE_PRICES = new HashMap<>();
    static {
        SERVICE_PRICES.put("General Checkup", new BigDecimal("2500.00"));
        SERVICE_PRICES.put("Cleaning", new BigDecimal("3500.00"));
        SERVICE_PRICES.put("Tooth Extraction", new BigDecimal("5000.00"));
        SERVICE_PRICES.put("Filling", new BigDecimal("4500.00"));
        SERVICE_PRICES.put("Root Canal", new BigDecimal("15000.00"));
        SERVICE_PRICES.put("Crown", new BigDecimal("20000.00"));
        SERVICE_PRICES.put("Whitening", new BigDecimal("12000.00"));
        SERVICE_PRICES.put("Orthodontics", new BigDecimal("50000.00"));
        SERVICE_PRICES.put("Emergency", new BigDecimal("6000.00"));
        SERVICE_PRICES.put("Consultation", new BigDecimal("2000.00"));
        SERVICE_PRICES.put("X-Ray", new BigDecimal("1500.00"));
        SERVICE_PRICES.put("Other", new BigDecimal("3000.00"));
    }

    @Override
    public List<BillResponse> getAllBills() {
        List<Bill> bills = billRepository.findAllByOrderByCreatedAtDesc();
        return convertToResponseList(bills);
    }

    @Override
    public BillResponse createBill(BillRequest billRequest) {
        Bill bill = new Bill();
        bill.setAppointmentId(billRequest.getAppointmentId());
        bill.setPatientId(billRequest.getPatientId());
        bill.setPatientName(billRequest.getPatientName());
        bill.setServiceType(billRequest.getServiceType());
        bill.setBaseAmount(billRequest.getBaseAmount());
        bill.setAdditionalCharges(billRequest.getAdditionalCharges());
        bill.setTotalAmount(billRequest.getTotalAmount());
        bill.setNotes(billRequest.getNotes());
        bill.setConfirmed(billRequest.getConfirmed() != null ? billRequest.getConfirmed() : false);

        Bill savedBill = billRepository.save(bill);
        return convertToResponse(savedBill);
    }

    @Override
    public BillResponse updateBill(Long billId, BillRequest billRequest) {
        Optional<Bill> billOpt = billRepository.findById(billId);
        if (billOpt.isEmpty()) {
            throw new IllegalArgumentException("Bill not found");
        }

        Bill bill = billOpt.get();
        if (bill.getConfirmed()) {
            throw new IllegalStateException("Cannot update confirmed bill");
        }

        bill.setBaseAmount(billRequest.getBaseAmount());
        bill.setAdditionalCharges(billRequest.getAdditionalCharges());
        bill.setTotalAmount(billRequest.getTotalAmount());
        bill.setNotes(billRequest.getNotes());
        bill.setConfirmed(billRequest.getConfirmed() != null ? billRequest.getConfirmed() : false);

        Bill updatedBill = billRepository.save(bill);
        return convertToResponse(updatedBill);
    }

    @Override
    public BillResponse confirmBill(Long billId) {
        Optional<Bill> billOpt = billRepository.findById(billId);
        if (billOpt.isEmpty()) {
            throw new IllegalArgumentException("Bill not found");
        }

        Bill bill = billOpt.get();
        bill.setConfirmed(true);
        Bill confirmedBill = billRepository.save(bill);
        return convertToResponse(confirmedBill);
    }

    @Override
    public BillResponse getBillById(Long billId) {
        Optional<Bill> billOpt = billRepository.findById(billId);
        if (billOpt.isEmpty()) {
            throw new IllegalArgumentException("Bill not found");
        }
        return convertToResponse(billOpt.get());
    }

    @Override
    public List<BillResponse> getBillsByAppointmentId(Long appointmentId) {
        List<Bill> bills = billRepository.findByAppointmentId(appointmentId);
        return convertToResponseList(bills);
    }

    @Override
    public List<BillResponse> getBillsByPatientId(String patientId) {
        List<Bill> bills = billRepository.findByPatientId(patientId);
        return convertToResponseList(bills);
    }

    private BillResponse convertToResponse(Bill bill) {
        return new BillResponse(
                bill.getId(),
                bill.getAppointmentId(),
                bill.getPatientId(),
                bill.getPatientName(),
                bill.getServiceType(),
                bill.getBaseAmount(),
                bill.getAdditionalCharges(),
                bill.getTotalAmount(),
                bill.getNotes(),
                bill.getConfirmed(),
                bill.getPaid(),
                bill.getCreatedAt(),
                bill.getUpdatedAt()
        );
    }

    private List<BillResponse> convertToResponseList(List<Bill> bills) {
        List<BillResponse> responses = new ArrayList<>();
        for (Bill bill : bills) {
            responses.add(convertToResponse(bill));
        }
        return responses;
    }

    @Override
    public BillResponse autoGenerateBillForAppointment(Long appointmentId) {
        // Check if bill already exists for this appointment
        List<Bill> existingBills = billRepository.findByAppointmentId(appointmentId);
        if (!existingBills.isEmpty()) {
            throw new IllegalStateException("Bill already exists for this appointment");
        }

        // Get appointment details
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        if (appointment.getPatient() == null) {
            throw new IllegalArgumentException("Cannot generate bill for appointment without patient");
        }

        // Get treatment records for additional notes
        List<TreatmentRecord> treatments = treatmentRecordRepository
                .findByAppointmentIdOrderByCreatedAtDesc(String.valueOf(appointmentId));

        // Calculate base amount from service type
        String serviceType = appointment.getServiceType() != null ? appointment.getServiceType() : "Other";
        BigDecimal baseAmount = SERVICE_PRICES.getOrDefault(serviceType, new BigDecimal("3000.00"));

        // Calculate additional charges based on prescriptions or additional procedures
        BigDecimal additionalCharges = BigDecimal.ZERO;
        StringBuilder billNotes = new StringBuilder();
        billNotes.append("Auto-generated bill for completed appointment\n");
        billNotes.append("Service: ").append(serviceType).append("\n");
        billNotes.append("Date: ").append(appointment.getAppointmentDate()).append("\n\n");

        if (!treatments.isEmpty()) {
            billNotes.append("Treatment Summary:\n");
            for (TreatmentRecord treatment : treatments) {
                if (treatment.getTreatmentNotes() != null && !treatment.getTreatmentNotes().isEmpty()) {
                    billNotes.append("- Notes: ").append(treatment.getTreatmentNotes()).append("\n");
                }
                if (treatment.getPrescriptions() != null && !treatment.getPrescriptions().isEmpty()) {
                    billNotes.append("- Prescriptions: ").append(treatment.getPrescriptions()).append("\n");
                    // Add prescription charges
                    additionalCharges = additionalCharges.add(new BigDecimal("500.00"));
                }
                if (treatment.getScansSummary() != null && !treatment.getScansSummary().isEmpty()) {
                    billNotes.append("- Scans: ").append(treatment.getScansSummary()).append("\n");
                    // Add scan charges
                    additionalCharges = additionalCharges.add(new BigDecimal("1500.00"));
                }
            }
        }

        billNotes.append("\nAll amounts in Sri Lankan Rupees (LKR)");

        // Calculate total
        BigDecimal totalAmount = baseAmount.add(additionalCharges);

        // Create bill
        Bill bill = new Bill();
        bill.setAppointmentId(appointmentId);
        bill.setPatientId(appointment.getPatient().getId());
        bill.setPatientName(appointment.getPatient().getFirstName() + " " + appointment.getPatient().getLastName());
        bill.setServiceType(serviceType);
        bill.setBaseAmount(baseAmount);
        bill.setAdditionalCharges(additionalCharges);
        bill.setTotalAmount(totalAmount);
        bill.setNotes(billNotes.toString());
        bill.setConfirmed(false); // Auto-generated bills need review

        Bill savedBill = billRepository.save(bill);
        return convertToResponse(savedBill);
    }

    @Override
    public BillResponse addAdditionalCharges(Long billId, BigDecimal additionalCharges, String notes) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new IllegalArgumentException("Bill not found"));

        if (Boolean.TRUE.equals(bill.getConfirmed())) {
            throw new IllegalStateException("Cannot modify confirmed bill");
        }

        // Add to existing additional charges
        BigDecimal currentAdditional = bill.getAdditionalCharges() != null ? 
                bill.getAdditionalCharges() : BigDecimal.ZERO;
        BigDecimal newAdditional = currentAdditional.add(additionalCharges);
        
        bill.setAdditionalCharges(newAdditional);
        
        // Recalculate total
        BigDecimal newTotal = bill.getBaseAmount().add(newAdditional);
        bill.setTotalAmount(newTotal);

        // Append notes if provided
        if (notes != null && !notes.trim().isEmpty()) {
            String currentNotes = bill.getNotes() != null ? bill.getNotes() : "";
            bill.setNotes(currentNotes + "\n\nAdditional Charges Added:\n" + notes);
        }

        Bill updatedBill = billRepository.save(bill);
        return convertToResponse(updatedBill);
    }

    @Override
    public BillResponse markBillAsPaid(Long billId) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new IllegalArgumentException("Bill not found"));

        if (!Boolean.TRUE.equals(bill.getConfirmed())) {
            throw new IllegalStateException("Cannot mark unconfirmed bill as paid");
        }

        if (Boolean.TRUE.equals(bill.getPaid())) {
            throw new IllegalStateException("Bill is already marked as paid");
        }

        bill.setPaid(true);
        
        Bill updatedBill = billRepository.save(bill);
        return convertToResponse(updatedBill);
    }

    @Override
    public List<Object> getDailySales() {
        // Get all paid bills from the last 30 days
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
        
        List<Bill> paidBills = billRepository.findByPaidTrueAndCreatedAtAfter(thirtyDaysAgo);
        
        // Group by date and calculate totals
        Map<String, Map<String, Object>> dailySalesMap = new HashMap<>();
        
        for (Bill bill : paidBills) {
            String date = bill.getCreatedAt().toLocalDate().toString();
            
            if (!dailySalesMap.containsKey(date)) {
                Map<String, Object> dayData = new HashMap<>();
                dayData.put("date", date);
                dayData.put("totalAmount", BigDecimal.ZERO);
                dayData.put("billCount", 0);
                dailySalesMap.put(date, dayData);
            }
            
            Map<String, Object> dayData = dailySalesMap.get(date);
            BigDecimal currentTotal = (BigDecimal) dayData.get("totalAmount");
            Integer currentCount = (Integer) dayData.get("billCount");
            
            dayData.put("totalAmount", currentTotal.add(bill.getTotalAmount()));
            dayData.put("billCount", currentCount + 1);
        }
        
        // Convert to list and sort by date
        List<Object> dailySales = new ArrayList<>(dailySalesMap.values());
        dailySales.sort((a, b) -> {
            @SuppressWarnings("unchecked")
            Map<String, Object> mapA = (Map<String, Object>) a;
            @SuppressWarnings("unchecked")
            Map<String, Object> mapB = (Map<String, Object>) b;
            String dateA = (String) mapA.get("date");
            String dateB = (String) mapB.get("date");
            return dateA.compareTo(dateB);
        });
        
        return dailySales;
    }

    @Override
    public List<BillResponse> getDailyBills(String date) {
        // Parse date (format: YYYY-MM-DD)
        LocalDate targetDate = LocalDate.parse(date);
        LocalDateTime startDateTime = targetDate.atStartOfDay();
        LocalDateTime endDateTime = targetDate.atTime(23, 59, 59);
        
        List<Bill> bills = billRepository.findByCreatedAtBetween(startDateTime, endDateTime);
        
        return convertToResponseList(bills);
    }

    @Override
    public List<BillResponse> getMonthlyBills(String month) {
        // Parse month (format: YYYY-MM)
        LocalDate startDate = LocalDate.parse(month + "-01");
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
        
        List<Bill> bills = billRepository.findByCreatedAtBetween(startDateTime, endDateTime);
        
        return convertToResponseList(bills);
    }

    @Override
    public byte[] generateMonthlyBillsPDF(String month) {
        List<BillResponse> bills = getMonthlyBills(month);
        
        // Create a simple but valid PDF structure
        StringBuilder pdf = new StringBuilder();
        
        // PDF Header
        pdf.append("%PDF-1.4\n");
        
        // Object 1: Catalog
        pdf.append("1 0 obj\n");
        pdf.append("<<\n");
        pdf.append("/Type /Catalog\n");
        pdf.append("/Pages 2 0 R\n");
        pdf.append(">>\n");
        pdf.append("endobj\n\n");
        
        // Object 2: Pages
        pdf.append("2 0 obj\n");
        pdf.append("<<\n");
        pdf.append("/Type /Pages\n");
        pdf.append("/Kids [3 0 R]\n");
        pdf.append("/Count 1\n");
        pdf.append(">>\n");
        pdf.append("endobj\n\n");
        
        // Object 3: Page
        pdf.append("3 0 obj\n");
        pdf.append("<<\n");
        pdf.append("/Type /Page\n");
        pdf.append("/Parent 2 0 R\n");
        pdf.append("/MediaBox [0 0 612 792]\n");
        pdf.append("/Contents 4 0 R\n");
        pdf.append("/Resources <<\n");
        pdf.append("/Font <<\n");
        pdf.append("/F1 5 0 R\n");
        pdf.append(">>\n");
        pdf.append(">>\n");
        pdf.append(">>\n");
        pdf.append("endobj\n\n");
        
        // Object 4: Font
        pdf.append("5 0 obj\n");
        pdf.append("<<\n");
        pdf.append("/Type /Font\n");
        pdf.append("/Subtype /Type1\n");
        pdf.append("/BaseFont /Helvetica\n");
        pdf.append(">>\n");
        pdf.append("endobj\n\n");
        
        // Build content
        StringBuilder content = new StringBuilder();
        content.append("BT\n");
        content.append("/F1 18 Tf\n");
        content.append("50 750 Td\n");
        content.append("(Monthly Bills Report - ").append(month).append(") Tj\n");
        content.append("0 -40 Td\n");
        content.append("/F1 12 Tf\n");
        content.append("(Generated on: ").append(java.time.LocalDate.now()).append(") Tj\n");
        content.append("0 -30 Td\n");
        content.append("(=====================================) Tj\n");
        content.append("0 -20 Td\n");
        
        BigDecimal totalAmount = BigDecimal.ZERO;
        int yPos = 650;
        
        for (BillResponse bill : bills) {
            if (yPos < 100) {
                content.append("0 -20 Td\n");
                content.append("(--- Page Break ---) Tj\n");
                content.append("0 -20 Td\n");
                yPos = 650;
            }
            
            content.append("(Bill #").append(bill.getId()).append(") Tj\n");
            content.append("0 -15 Td\n");
            content.append("(Patient: ").append(bill.getPatientName()).append(") Tj\n");
            content.append("0 -15 Td\n");
            content.append("(Service: ").append(bill.getServiceType()).append(") Tj\n");
            content.append("0 -15 Td\n");
            content.append("(Amount: LKR ").append(bill.getTotalAmount()).append(") Tj\n");
            content.append("0 -15 Td\n");
            content.append("(Status: ").append(bill.getPaid() ? "Paid" : "Unpaid").append(") Tj\n");
            content.append("0 -15 Td\n");
            content.append("(Date: ").append(bill.getCreatedAt()).append(") Tj\n");
            content.append("0 -20 Td\n");
            content.append("(-------------------------------------) Tj\n");
            content.append("0 -15 Td\n");
            
            totalAmount = totalAmount.add(bill.getTotalAmount());
            yPos -= 120;
        }
        
        content.append("0 -30 Td\n");
        content.append("/F1 14 Tf\n");
        content.append("(TOTAL AMOUNT: LKR ").append(totalAmount).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(TOTAL BILLS: ").append(bills.size()).append(") Tj\n");
        content.append("ET\n");
        
        // Object 4: Content stream
        pdf.append("4 0 obj\n");
        pdf.append("<<\n");
        pdf.append("/Length ").append(content.length()).append("\n");
        pdf.append(">>\n");
        pdf.append("stream\n");
        pdf.append(content.toString());
        pdf.append("endstream\n");
        pdf.append("endobj\n\n");
        
        // Cross-reference table
        pdf.append("xref\n");
        pdf.append("0 5\n");
        pdf.append("0000000000 65535 f \n");
        pdf.append("0000000009 00000 n \n");
        pdf.append("0000000058 00000 n \n");
        pdf.append("0000000115 00000 n \n");
        pdf.append("0000000204 00000 n \n");
        pdf.append("trailer\n");
        pdf.append("<<\n");
        pdf.append("/Size 5\n");
        pdf.append("/Root 1 0 R\n");
        pdf.append(">>\n");
        pdf.append("startxref\n");
        pdf.append("500\n");
        pdf.append("%%EOF\n");
        
        return pdf.toString().getBytes();
    }
}
