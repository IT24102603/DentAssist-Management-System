package com.dentassist.observer;

import com.dentassist.entity.Appointment;
import java.util.ArrayList;
import java.util.List;

/**
 * Observer Pattern for Appointment Notifications
 * Notifies all registered observers when an appointment status changes
 */

// Observer Interface
public interface AppointmentObserver {
    void update(Appointment appointment, String eventType);
}

// Subject Interface
public interface AppointmentSubject {
    void attach(AppointmentObserver observer);
    void detach(AppointmentObserver observer);
    void notifyObservers(Appointment appointment, String eventType);
}

// Concrete Subject
public class AppointmentNotificationService implements AppointmentSubject {
    private static AppointmentNotificationService instance;
    private List<AppointmentObserver> observers = new ArrayList<>();
    
    private AppointmentNotificationService() {}
    
    public static synchronized AppointmentNotificationService getInstance() {
        if (instance == null) {
            instance = new AppointmentNotificationService();
        }
        return instance;
    }
    
    @Override
    public void attach(AppointmentObserver observer) {
        if (!observers.contains(observer)) {
            observers.add(observer);
        }
    }
    
    @Override
    public void detach(AppointmentObserver observer) {
        observers.remove(observer);
    }
    
    @Override
    public void notifyObservers(Appointment appointment, String eventType) {
        for (AppointmentObserver observer : observers) {
            observer.update(appointment, eventType);
        }
    }
    
    public void notifyAppointmentCreated(Appointment appointment) {
        notifyObservers(appointment, "CREATED");
    }
    
    public void notifyAppointmentUpdated(Appointment appointment) {
        notifyObservers(appointment, "UPDATED");
    }
    
    public void notifyAppointmentCancelled(Appointment appointment) {
        notifyObservers(appointment, "CANCELLED");
    }
    
    public void notifyAppointmentCompleted(Appointment appointment) {
        notifyObservers(appointment, "COMPLETED");
    }
}

// Concrete Observer - Patient Notification Observer
public class PatientNotificationObserver implements AppointmentObserver {
    @Override
    public void update(Appointment appointment, String eventType) {
        String message = switch (eventType) {
            case "CREATED" -> "Your appointment has been created and is pending approval.";
            case "UPDATED" -> "Your appointment details have been updated.";
            case "CANCELLED" -> "Your appointment has been cancelled.";
            case "COMPLETED" -> "Your appointment has been marked as completed.";
            default -> "Your appointment status has changed.";
        };
        
        // In a real implementation, this would send a notification to the patient
        System.out.println("Notification to Patient " + appointment.getPatient().getId() + 
                          ": " + message);
    }
}

// Concrete Observer - Dentist Notification Observer
public class DentistNotificationObserver implements AppointmentObserver {
    @Override
    public void update(Appointment appointment, String eventType) {
        String message = switch (eventType) {
            case "CREATED" -> "New appointment assigned to you.";
            case "UPDATED" -> "Your assigned appointment has been updated.";
            case "CANCELLED" -> "An appointment assigned to you has been cancelled.";
            case "COMPLETED" -> "Appointment marked as completed in system.";
            default -> "Appointment update notification.";
        };
        
        // In a real implementation, this would notify the assigned dentist
        System.out.println("Notification to Dentist " + appointment.getAssignedDoctor() + 
                          ": " + message);
    }
}

