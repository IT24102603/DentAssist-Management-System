package com.dentassist.controller;

import com.dentassist.dto.response.ApiResponse;
import com.dentassist.dto.request.BillRequest;
import com.dentassist.dto.response.BillResponse;
import com.dentassist.service.BillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "http://localhost:3000")
public class BillController {

    @Autowired
    private BillService billService;

    @GetMapping
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','DENTIST','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getAllBills() {
        try {
            List<BillResponse> bills = billService.getAllBills();
            return ResponseEntity.ok(new ApiResponse(true, "Bills retrieved successfully", bills));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving bills: " + e.getMessage(), null));
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> createBill(@RequestBody BillRequest billRequest) {
        try {
            BillResponse bill = billService.createBill(billRequest);
            return ResponseEntity.ok(new ApiResponse(true, "Bill created successfully", bill));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error creating bill: " + e.getMessage(), null));
        }
    }

    @PutMapping("/{billId}")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> updateBill(@PathVariable Long billId, @RequestBody BillRequest billRequest) {
        try {
            BillResponse bill = billService.updateBill(billId, billRequest);
            return ResponseEntity.ok(new ApiResponse(true, "Bill updated successfully", bill));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error updating bill: " + e.getMessage(), null));
        }
    }

    @PutMapping("/{billId}/confirm")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> confirmBill(@PathVariable Long billId) {
        try {
            BillResponse bill = billService.confirmBill(billId);
            return ResponseEntity.ok(new ApiResponse(true, "Bill confirmed successfully", bill));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error confirming bill: " + e.getMessage(), null));
        }
    }

    @GetMapping("/{billId}")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','DENTIST','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getBillById(@PathVariable Long billId) {
        try {
            BillResponse bill = billService.getBillById(billId);
            return ResponseEntity.ok(new ApiResponse(true, "Bill retrieved successfully", bill));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving bill: " + e.getMessage(), null));
        }
    }

    @GetMapping("/appointment/{appointmentId}")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','DENTIST','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getBillsByAppointmentId(@PathVariable Long appointmentId) {
        try {
            List<BillResponse> bills = billService.getBillsByAppointmentId(appointmentId);
            return ResponseEntity.ok(new ApiResponse(true, "Bills retrieved successfully", bills));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving bills: " + e.getMessage(), null));
        }
    }

    @GetMapping("/patient/{patientId}")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','DENTIST','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> getBillsByPatientId(@PathVariable String patientId) {
        try {
            List<BillResponse> bills = billService.getBillsByPatientId(patientId);
            return ResponseEntity.ok(new ApiResponse(true, "Bills retrieved successfully", bills));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving bills: " + e.getMessage(), null));
        }
    }

    @PutMapping("/{billId}/add-charges")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> addAdditionalCharges(
            @PathVariable Long billId,
            @RequestParam("amount") java.math.BigDecimal amount,
            @RequestParam(value = "notes", required = false) String notes) {
        try {
            BillResponse bill = billService.addAdditionalCharges(billId, amount, notes);
            return ResponseEntity.ok(new ApiResponse(true, "Additional charges added successfully", bill));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error adding charges: " + e.getMessage(), null));
        }
    }

    @PutMapping("/{billId}/mark-paid")
    @PreAuthorize("hasAnyRole('CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> markBillAsPaid(@PathVariable Long billId) {
        try {
            BillResponse bill = billService.markBillAsPaid(billId);
            return ResponseEntity.ok(new ApiResponse(true, "Bill marked as paid successfully", bill));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error marking bill as paid: " + e.getMessage(), null));
        }
    }

    @PostMapping("/auto-generate/{appointmentId}")
    @PreAuthorize("hasAnyRole('DENTIST','CLINIC_MANAGER','RECEPTIONIST')")
    public ResponseEntity<ApiResponse> autoGenerateBill(@PathVariable Long appointmentId) {
        try {
            BillResponse bill = billService.autoGenerateBillForAppointment(appointmentId);
            return ResponseEntity.ok(new ApiResponse(true, "Bill auto-generated successfully", bill));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error auto-generating bill: " + e.getMessage(), null));
        }
    }

    @GetMapping("/daily-sales")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getDailySales() {
        try {
            List<Object> dailySales = billService.getDailySales();
            return ResponseEntity.ok(new ApiResponse(true, "Daily sales retrieved successfully", dailySales));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving daily sales: " + e.getMessage(), null));
        }
    }

    @GetMapping("/monthly")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getMonthlyBills(@RequestParam String month) {
        try {
            List<BillResponse> bills = billService.getMonthlyBills(month);
            return ResponseEntity.ok(new ApiResponse(true, "Monthly bills retrieved successfully", bills));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving monthly bills: " + e.getMessage(), null));
        }
    }

    @GetMapping("/daily")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<ApiResponse> getDailyBills(@RequestParam String date) {
        try {
            List<BillResponse> bills = billService.getDailyBills(date);
            return ResponseEntity.ok(new ApiResponse(true, "Daily bills retrieved successfully", bills));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error retrieving daily bills: " + e.getMessage(), null));
        }
    }

    @GetMapping("/monthly/download")
    @PreAuthorize("hasRole('CLINIC_MANAGER')")
    public ResponseEntity<byte[]> downloadMonthlyBills(@RequestParam String month) {
        try {
            System.out.println("Generating PDF for month: " + month);
            byte[] pdfBytes = billService.generateMonthlyBillsPDF(month);
            System.out.println("PDF generated successfully, size: " + pdfBytes.length + " bytes");
            
            String filename = "monthly-bills-" + month + ".pdf";
            
            return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + filename + "\"")
                .header("Content-Type", "application/pdf")
                .header("Content-Length", String.valueOf(pdfBytes.length))
                .body(pdfBytes);
        } catch (Exception e) {
            System.err.println("Error generating PDF: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(null);
        }
    }
}
