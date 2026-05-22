package com.dentassist.service;

import org.springframework.stereotype.Service;
import com.dentassist.entity.Bill;
import com.dentassist.entity.Appointment;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Factory Method Pattern for Bill Creation
 * Creates different types of bills based on the bill type
 */
@Service
public class BillFactory {
    
    public enum BillType {
        STANDARD,
        EMERGENCY,
        CONSULTATION,
        TREATMENT
    }
    
    /**
     * Create a bill based on the bill type
     */
    public Bill createBill(BillType type, Appointment appointment, 
                          BigDecimal baseAmount, String serviceType) {
        return switch (type) {
            case EMERGENCY -> createEmergencyBill(appointment, baseAmount, serviceType);
            case CONSULTATION -> createConsultationBill(appointment, baseAmount, serviceType);
            case TREATMENT -> createTreatmentBill(appointment, baseAmount, serviceType);
            default -> createStandardBill(appointment, baseAmount, serviceType);
        };
    }
    
    private Bill createStandardBill(Appointment appointment, BigDecimal baseAmount, String serviceType) {
        Bill bill = new Bill();
        bill.setAppointmentId(appointment.getId());
        bill.setPatientId(appointment.getPatient().getId());
        bill.setPatientName(appointment.getPatient().getFirstName() + " " + 
                           appointment.getPatient().getLastName());
        bill.setServiceType(serviceType);
        bill.setBaseAmount(baseAmount);
        bill.setAdditionalCharges(BigDecimal.ZERO);
        bill.setTotalAmount(baseAmount);
        bill.setConfirmed(false);
        bill.setPaid(false);
        return bill;
    }
    
    private Bill createEmergencyBill(Appointment appointment, BigDecimal baseAmount, String serviceType) {
        Bill bill = createStandardBill(appointment, baseAmount, serviceType);
        bill.setNotes("Emergency Service - Priority handling fee included");
        // Emergency charges have a 20% surcharge
        BigDecimal emergencySurcharge = baseAmount.multiply(new BigDecimal("0.20"));
        bill.setAdditionalCharges(emergencySurcharge);
        bill.setTotalAmount(baseAmount.add(emergencySurcharge));
        return bill;
    }
    
    private Bill createConsultationBill(Appointment appointment, BigDecimal baseAmount, String serviceType) {
        Bill bill = createStandardBill(appointment, baseAmount, serviceType);
        bill.setNotes("Consultation Service - No additional procedures performed");
        return bill;
    }
    
    private Bill createTreatmentBill(Appointment appointment, BigDecimal baseAmount, String serviceType) {
        Bill bill = createStandardBill(appointment, baseAmount, serviceType);
        bill.setNotes("Treatment Service - Full procedure with follow-up care");
        // Treatment bills may have additional charges for materials
        bill.setAdditionalCharges(BigDecimal.ZERO);
        return bill;
    }
    
    /**
     * Determine bill type from service type
     */
    public BillType getBillTypeFromService(String serviceType) {
        return switch (serviceType.toLowerCase()) {
            case "emergency" -> BillType.EMERGENCY;
            case "consultation" -> BillType.CONSULTATION;
            case "general checkup", "cleaning", "tooth extraction", "filling", 
                 "root canal", "crown", "whitening", "orthodontics" -> BillType.TREATMENT;
            default -> BillType.STANDARD;
        };
    }
}

