package com.dentassist.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    // All dependencies removed since test data creation is disabled

    @Override
    public void run(String... args) throws Exception {
        // Test data creation disabled - users should sign up manually through the website
        System.out.println("DataInitializer: Test data creation is disabled. Users should sign up manually through the website.");
    }

    /*
     * All test data creation methods have been removed since test data creation is disabled.
     * If you need to re-enable test data creation for development purposes:
     * 1. Uncomment the required imports at the top of this file
     * 2. Add back the @Autowired dependencies 
     * 3. Uncomment the method calls in the run() method above
     * 4. Uncomment the methods below
     */
    
    /*
    private void createDentists() {
        if (adminUserRepository.findByEmail("ferdi@dentassist.com").isEmpty()) {
            AdminUser dentist1 = new AdminUser();
            dentist1.setId(userIdGenerationService.generateUserId(Role.DENTIST));
            dentist1.setEmail("ferdi@dentassist.com");
            dentist1.setPassword(passwordEncoder.encode("password123"));
            dentist1.setFirstName("Ferdi");
            dentist1.setLastName("De Silva");
            dentist1.setPhoneNumber("0771234567");
            dentist1.setRole(Role.DENTIST);
            dentist1.setIsActive(true);
            adminUserRepository.save(dentist1);
        }

        if (adminUserRepository.findByEmail("sarah@dentassist.com").isEmpty()) {
            AdminUser dentist2 = new AdminUser();
            dentist2.setId(userIdGenerationService.generateUserId(Role.DENTIST));
            dentist2.setEmail("sarah@dentassist.com");
            dentist2.setPassword(passwordEncoder.encode("password123"));
            dentist2.setFirstName("Sarah");
            dentist2.setLastName("Johnson");
            dentist2.setPhoneNumber("0771234568");
            dentist2.setRole(Role.DENTIST);
            dentist2.setIsActive(true);
            adminUserRepository.save(dentist2);
        }

        if (adminUserRepository.findByEmail("michael@dentassist.com").isEmpty()) {
            AdminUser dentist3 = new AdminUser();
            dentist3.setId(userIdGenerationService.generateUserId(Role.DENTIST));
            dentist3.setEmail("michael@dentassist.com");
            dentist3.setPassword(passwordEncoder.encode("password123"));
            dentist3.setFirstName("Michael");
            dentist3.setLastName("Chen");
            dentist3.setPhoneNumber("0771234569");
            dentist3.setRole(Role.DENTIST);
            dentist3.setIsActive(true);
            adminUserRepository.save(dentist3);
        }
    }

    private void createNurses() {
        if (adminUserRepository.findByEmail("alice@dentassist.com").isEmpty()) {
            AdminUser nurse1 = new AdminUser();
            nurse1.setId(userIdGenerationService.generateUserId(Role.NURSE));
            nurse1.setEmail("alice@dentassist.com");
            nurse1.setPassword(passwordEncoder.encode("password123"));
            nurse1.setFirstName("Alice");
            nurse1.setLastName("Williams");
            nurse1.setPhoneNumber("0771234570");
            nurse1.setRole(Role.NURSE);
            nurse1.setIsActive(true);
            adminUserRepository.save(nurse1);
        }

        if (adminUserRepository.findByEmail("emma@dentassist.com").isEmpty()) {
            AdminUser nurse2 = new AdminUser();
            nurse2.setId(userIdGenerationService.generateUserId(Role.NURSE));
            nurse2.setEmail("emma@dentassist.com");
            nurse2.setPassword(passwordEncoder.encode("password123"));
            nurse2.setFirstName("Emma");
            nurse2.setLastName("Brown");
            nurse2.setPhoneNumber("0771234571");
            nurse2.setRole(Role.NURSE);
            nurse2.setIsActive(true);
            adminUserRepository.save(nurse2);
        }

        if (adminUserRepository.findByEmail("lisa@dentassist.com").isEmpty()) {
            AdminUser nurse3 = new AdminUser();
            nurse3.setId(userIdGenerationService.generateUserId(Role.NURSE));
            nurse3.setEmail("lisa@dentassist.com");
            nurse3.setPassword(passwordEncoder.encode("password123"));
            nurse3.setFirstName("Lisa");
            nurse3.setLastName("Davis");
            nurse3.setPhoneNumber("0771234572");
            nurse3.setRole(Role.NURSE);
            nurse3.setIsActive(true);
            adminUserRepository.save(nurse3);
        }
    }

    private void createPatients() {
        if (patientRepository.findByEmail("wishwa@example.com").isEmpty()) {
            Patient patient1 = new Patient();
            patient1.setId(userIdGenerationService.generateUserId(Role.PATIENT));
            patient1.setEmail("wishwa@example.com");
            patient1.setPassword(passwordEncoder.encode("password123"));
            patient1.setFirstName("Wishwa");
            patient1.setLastName("Perera");
            patient1.setPhoneNumber("0779876543");
            patient1.setDateOfBirth(LocalDate.of(1990, 5, 15));
            patient1.setIsActive(true);
            patientRepository.save(patient1);
        }

        if (patientRepository.findByEmail("john@example.com").isEmpty()) {
            Patient patient2 = new Patient();
            patient2.setId(userIdGenerationService.generateUserId(Role.PATIENT));
            patient2.setEmail("john@example.com");
            patient2.setPassword(passwordEncoder.encode("password123"));
            patient2.setFirstName("John");
            patient2.setLastName("Smith");
            patient2.setPhoneNumber("0779876544");
            patient2.setDateOfBirth(LocalDate.of(1985, 8, 20));
            patient2.setIsActive(true);
            patientRepository.save(patient2);
        }
    }

    private void createReceptionist() {
        if (adminUserRepository.findByEmail("meththa@dentassist.com").isEmpty()) {
            AdminUser receptionist = new AdminUser();
            receptionist.setId(userIdGenerationService.generateUserId(Role.RECEPTIONIST));
            receptionist.setEmail("meththa@dentassist.com");
            receptionist.setPassword(passwordEncoder.encode("password123"));
            receptionist.setFirstName("Meththa");
            receptionist.setLastName("De Silva");
            receptionist.setPhoneNumber("0771234560");
            receptionist.setRole(Role.RECEPTIONIST);
            receptionist.setIsActive(true);
            adminUserRepository.save(receptionist);
        }
    }

    private void createClinicManager() {
        if (adminUserRepository.findByEmail("manager@dentassist.com").isEmpty()) {
            AdminUser clinicManager = new AdminUser();
            clinicManager.setId(userIdGenerationService.generateUserId(Role.CLINIC_MANAGER));
            clinicManager.setEmail("manager@dentassist.com");
            clinicManager.setPassword(passwordEncoder.encode("password123"));
            clinicManager.setFirstName("David");
            clinicManager.setLastName("Wilson");
            clinicManager.setPhoneNumber("0771234580");
            clinicManager.setRole(Role.CLINIC_MANAGER);
            clinicManager.setIsActive(true);
            adminUserRepository.save(clinicManager);
        }
    }
    */
}
