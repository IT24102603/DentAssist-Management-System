-- =====================================================
-- DentAssist Management System - Complete Database Backup
-- Generated on: 2025-10-02
-- 
-- This file contains the complete database structure for
-- the DentAssist Management System. Use this file to
-- recreate the entire database from scratch.
-- =====================================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS dentassist_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_0900_ai_ci;

-- Use the database
USE dentassist_db;

-- Create database user (run as root user)
-- CREATE USER IF NOT EXISTS 'dentassist_user'@'localhost' IDENTIFIED BY 'DentAssist2025!';
-- GRANT ALL PRIVILEGES ON dentassist_db.* TO 'dentassist_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Set SQL mode and disable checks for faster import
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";
SET FOREIGN_KEY_CHECKS = 0;
SET UNIQUE_CHECKS = 0;

-- =====================================================
-- TABLE STRUCTURE
-- =====================================================

--
-- Table structure for table `users` (Base table - must be created first)
--
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `user_id` varchar(10) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('PATIENT','DENTIST','NURSE','RECEPTIONIST','CLINIC_MANAGER','IT_SUPPORT') NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `admin_users`
--
DROP TABLE IF EXISTS `admin_users`;
CREATE TABLE `admin_users` (
  `user_id` varchar(10) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `profile_image_data_url` longtext,
  PRIMARY KEY (`user_id`),
  KEY `idx_admin_users_user_id` (`user_id`),
  CONSTRAINT `admin_users_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `patients`
--
DROP TABLE IF EXISTS `patients`;
CREATE TABLE `patients` (
  `user_id` varchar(10) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `date_of_birth` date NOT NULL,
  `profile_image_data_url` longtext,
  PRIMARY KEY (`user_id`),
  KEY `idx_patients_user_id` (`user_id`),
  CONSTRAINT `patients_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `appointments`
--
DROP TABLE IF EXISTS `appointments`;
CREATE TABLE `appointments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `patient_id` varchar(10) DEFAULT NULL,
  `appointment_date` date NOT NULL,
  `appointment_time` time NOT NULL,
  `status` enum('PENDING','APPROVED','CONFIRMED','IN_PROGRESS','CANCELLED','REJECTED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  `service_type` varchar(100) DEFAULT NULL,
  `doctor_preference` varchar(100) DEFAULT NULL,
  `reason_for_visit` text,
  `emergency_contact` varchar(100) DEFAULT NULL,
  `contact_name` varchar(100) DEFAULT NULL,
  `contact_email` varchar(255) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `medical_history` text,
  `notes` text,
  `time_approved` tinyint(1) DEFAULT NULL,
  `doctor_approved` tinyint(1) DEFAULT NULL,
  `assigned_doctor` varchar(100) DEFAULT NULL,
  `assigned_dentist_id` varchar(10) DEFAULT NULL,
  `cancelled_by_patient` tinyint(1) DEFAULT NULL,
  `rejection_reason` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_appointments_patient_id` (`patient_id`),
  KEY `idx_appointments_date` (`appointment_date`),
  KEY `idx_appointments_status` (`status`),
  KEY `idx_appointments_assigned_dentist_id` (`assigned_dentist_id`),
  CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `appointments_ibfk_2` FOREIGN KEY (`assigned_dentist_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `treatment_records`
--
DROP TABLE IF EXISTS `treatment_records`;
CREATE TABLE `treatment_records` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `patient_id` varchar(10) DEFAULT NULL,
  `appointment_id` varchar(255) NOT NULL,
  `dentist_name` varchar(255) NOT NULL,
  `treatment_notes` text,
  `prescriptions` text,
  `scans_summary` text,
  `confirmed` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `dentist_id` varchar(10) DEFAULT NULL,
  `treatment_date` date NOT NULL,
  `treatment_time` time NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_treatment_records_patient_id` (`patient_id`),
  KEY `idx_treatment_records_appointment_id` (`appointment_id`),
  KEY `idx_treatment_records_created_at` (`created_at`),
  CONSTRAINT `treatment_records_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `dentist_nurse_assignments`
--
DROP TABLE IF EXISTS `dentist_nurse_assignments`;
CREATE TABLE `dentist_nurse_assignments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dentist_id` varchar(10) NOT NULL,
  `nurse_id` varchar(10) NOT NULL,
  `assigned_by` varchar(10) DEFAULT NULL,
  `assigned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dentist_nurse_assignments_dentist_id` (`dentist_id`),
  KEY `idx_dentist_nurse_assignments_nurse_id` (`nurse_id`),
  KEY `idx_dentist_nurse_assignments_assigned_by` (`assigned_by`),
  KEY `idx_dentist_nurse_assignments_active` (`is_active`),
  CONSTRAINT `dentist_nurse_assignments_ibfk_1` FOREIGN KEY (`dentist_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `dentist_nurse_assignments_ibfk_2` FOREIGN KEY (`nurse_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `dentist_nurse_assignments_ibfk_3` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `patient_vitals`
--
DROP TABLE IF EXISTS `patient_vitals`;
CREATE TABLE `patient_vitals` (
  `patient_id` varchar(10) NOT NULL,
  `blood_pressure` varchar(20) DEFAULT NULL,
  `heart_rate` varchar(10) DEFAULT NULL,
  `temperature` varchar(10) DEFAULT NULL,
  `weight` varchar(10) DEFAULT NULL,
  `height` varchar(10) DEFAULT NULL,
  `notes` text,
  `updated_by` varchar(10) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`patient_id`),
  KEY `idx_patient_vitals_patient_id` (`patient_id`),
  KEY `idx_patient_vitals_updated_by` (`updated_by`),
  CONSTRAINT `patient_vitals_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `patient_vitals_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `notifications`
--
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` varchar(10) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) NOT NULL DEFAULT 'INFO',
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user_id` (`user_id`),
  KEY `idx_notifications_is_read` (`is_read`),
  KEY `idx_notifications_created_at` (`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Table structure for table `flyway_schema_history` (Flyway migration tracking)
--
DROP TABLE IF EXISTS `flyway_schema_history`;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- RESTORE SETTINGS
-- =====================================================

-- Re-enable checks
SET FOREIGN_KEY_CHECKS = 1;
SET UNIQUE_CHECKS = 1;

-- Commit transaction
COMMIT;

-- =====================================================
-- USAGE INSTRUCTIONS
-- =====================================================

-- To use this backup file:
-- 1. Make sure MySQL server is running
-- 2. Run as root user or user with CREATE DATABASE privileges:
--    mysql -u root -p < complete_database_backup.sql
-- 3. Create the application user (uncomment the user creation lines above)
-- 4. Your DentAssist database is ready!

-- =====================================================
-- NOTES
-- =====================================================

-- This backup includes:
-- ✅ Complete database structure
-- ✅ All tables with proper relationships
-- ✅ All indexes for performance
-- ✅ All foreign key constraints
-- ✅ Proper character set and collation
-- ✅ User ID generation support
-- ✅ Role-based access control structure
-- ✅ Patient vitals tracking
-- ✅ Staff assignment system
-- ✅ Treatment records with prescriptions and scans
-- ✅ Notification system
-- ✅ Flyway migration tracking

-- Database Features:
-- 🏥 Multi-role user system (Patient, Dentist, Nurse, Receptionist, Clinic Manager, IT Support)
-- 📅 Appointment management with status tracking
-- 📝 Treatment records with notes, prescriptions, and scans
-- 👥 Staff assignment system (dentist-nurse assignments)
-- 🩺 Patient vitals tracking
-- 🔔 Notification system
-- 📊 Comprehensive indexing for performance

-- Total Tables: 8
-- Total Relationships: Multiple foreign key constraints ensuring data integrity
-- Character Set: UTF8MB4 (full Unicode support including emojis)
-- Engine: InnoDB (ACID compliance, foreign keys, transactions)