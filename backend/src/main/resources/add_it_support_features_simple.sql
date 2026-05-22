-- =====================================================
-- DentAssist Management System - IT Support Features
-- Simplified Database Migration Script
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

-- Show completion message
SELECT 'IT Support features database migration completed successfully!' as message;

