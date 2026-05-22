-- =====================================================
-- DentAssist Management System - IT Support Features
-- Database Migration Script
-- =====================================================

-- Create login_logs table
CREATE TABLE IF NOT EXISTS `login_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` varchar(10) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `status` enum('SUCCESS','FAILED') NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `failure_reason` varchar(500) DEFAULT NULL,
  `login_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_login_logs_user_id` (`user_id`),
  KEY `idx_login_logs_email` (`email`),
  KEY `idx_login_logs_status` (`status`),
  KEY `idx_login_logs_login_time` (`login_time`),
  CONSTRAINT `login_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Create error_reports table
CREATE TABLE IF NOT EXISTS `error_reports` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `reported_by_user_id` varchar(10) NOT NULL,
  `reporter_email` varchar(255) NOT NULL,
  `reporter_role` enum('PATIENT','DENTIST','NURSE','RECEPTIONIST','CLINIC_MANAGER','IT_SUPPORT') NOT NULL,
  `error_title` varchar(200) NOT NULL,
  `error_description` varchar(2000) NOT NULL,
  `severity` enum('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL,
  `status` enum('PENDING','IN_PROGRESS','RESOLVED','CLOSED') NOT NULL DEFAULT 'PENDING',
  `error_location` varchar(500) DEFAULT NULL,
  `steps_to_reproduce` varchar(1000) DEFAULT NULL,
  `browser_info` varchar(200) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `assigned_to_user_id` varchar(10) DEFAULT NULL,
  `resolution` varchar(2000) DEFAULT NULL,
  `it_notes` varchar(2000) DEFAULT NULL,
  `reported_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `resolved_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_error_reports_reported_by` (`reported_by_user_id`),
  KEY `idx_error_reports_assigned_to` (`assigned_to_user_id`),
  KEY `idx_error_reports_status` (`status`),
  KEY `idx_error_reports_severity` (`severity`),
  KEY `idx_error_reports_reported_at` (`reported_at`),
  CONSTRAINT `error_reports_ibfk_1` FOREIGN KEY (`reported_by_user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `error_reports_ibfk_2` FOREIGN KEY (`assigned_to_user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Add completion tracking columns to appointments table if they don't exist
-- Note: MySQL doesn't support IF NOT EXISTS for ADD COLUMN, so we'll use a different approach

-- Check if columns exist and add them if they don't
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
   WHERE table_name = 'appointments' 
   AND table_schema = 'dentassist_db' 
   AND column_name = 'dentist_completed') = 0,
  'ALTER TABLE appointments ADD COLUMN dentist_completed tinyint(1) DEFAULT 0',
  'SELECT "dentist_completed column already exists"'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
   WHERE table_name = 'appointments' 
   AND table_schema = 'dentassist_db' 
   AND column_name = 'nurse_completed') = 0,
  'ALTER TABLE appointments ADD COLUMN nurse_completed tinyint(1) DEFAULT 0',
  'SELECT "nurse_completed column already exists"'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
   WHERE table_name = 'appointments' 
   AND table_schema = 'dentassist_db' 
   AND column_name = 'bill_generated') = 0,
  'ALTER TABLE appointments ADD COLUMN bill_generated tinyint(1) DEFAULT 0',
  'SELECT "bill_generated column already exists"'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Create indexes for better performance (ignore errors if they already exist)
CREATE INDEX `idx_appointments_dentist_completed` ON `appointments` (`dentist_completed`);
CREATE INDEX `idx_appointments_nurse_completed` ON `appointments` (`nurse_completed`);
CREATE INDEX `idx_appointments_bill_generated` ON `appointments` (`bill_generated`);

-- Insert sample error reports for testing (optional)
INSERT IGNORE INTO `error_reports` (
  `reported_by_user_id`, 
  `reporter_email`, 
  `reporter_role`, 
  `error_title`, 
  `error_description`, 
  `severity`, 
  `status`,
  `error_location`,
  `steps_to_reproduce`,
  `browser_info`
) VALUES 
(
  (SELECT user_id FROM users WHERE role = 'DENTIST' LIMIT 1),
  (SELECT email FROM users WHERE role = 'DENTIST' LIMIT 1),
  'DENTIST',
  'Dashboard loading slowly',
  'The dashboard takes more than 10 seconds to load completely, especially when viewing appointment lists.',
  'MEDIUM',
  'PENDING',
  'Dentist Dashboard',
  '1. Login as dentist\n2. Navigate to dashboard\n3. Wait for appointments to load',
  'Chrome 120.0'
),
(
  (SELECT user_id FROM users WHERE role = 'NURSE' LIMIT 1),
  (SELECT email FROM users WHERE role = 'NURSE' LIMIT 1),
  'NURSE',
  'Patient vitals not saving',
  'When entering patient vitals, the form submits but data is not saved to the database.',
  'HIGH',
  'PENDING',
  'Patient Management',
  '1. Login as nurse\n2. Go to patient management\n3. Enter vitals\n4. Click save\n5. Check if data is saved',
  'Firefox 121.0'
);

-- Show completion message
SELECT 'IT Support features database migration completed successfully!' as message;
