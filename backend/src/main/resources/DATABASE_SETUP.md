# DentAssist Database Setup Guide

## Overview
This guide explains how to set up the DentAssist Management System database using the complete database backup file.

## Prerequisites
- MySQL Server 8.0 or higher
- MySQL client tools
- Administrative access to MySQL server

## Database Setup Instructions

### 1. Using the Complete Database Backup

The file `complete_database_backup.sql` contains the entire database structure needed for the DentAssist Management System.

#### Option A: Command Line Setup (Recommended)
```bash
# 1. Login to MySQL as root
mysql -u root -p

# 2. Run the backup script
source /path/to/complete_database_backup.sql

# 3. Create application user (if not already created)
CREATE USER IF NOT EXISTS 'dentassist_user'@'localhost' IDENTIFIED BY 'DentAssist2025!';
GRANT ALL PRIVILEGES ON dentassist_db.* TO 'dentassist_user'@'localhost';
FLUSH PRIVILEGES;
```

#### Option B: Direct Import
```bash
# Import the entire database structure
mysql -u root -p < complete_database_backup.sql
```

### 2. Verify Database Setup

After running the backup, verify the setup:

```sql
-- Check if database exists
SHOW DATABASES LIKE 'dentassist_db';

-- Use the database
USE dentassist_db;

-- Check all tables are created
SHOW TABLES;

-- Verify table structure (example)
DESCRIBE users;
DESCRIBE appointments;
DESCRIBE treatment_records;
```

Expected tables:
- `users` (base user table)
- `admin_users` (dentists, nurses, etc.)
- `patients` (patient-specific data)
- `appointments` (appointment management)
- `treatment_records` (treatment notes, prescriptions, scans)
- `dentist_nurse_assignments` (staff assignments)
- `patient_vitals` (patient health data)
- `notifications` (system notifications)
- `flyway_schema_history` (migration tracking)

### 3. Application Configuration

Ensure your `application.properties` has the correct database settings:

```properties
# MySQL configuration
spring.datasource.url=jdbc:mysql://localhost:3306/dentassist_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=dentassist_user
spring.datasource.password=DentAssist2025!

# JPA settings
spring.jpa.hibernate.ddl-auto=none

# Flyway disabled (using complete backup instead)
spring.flyway.enabled=false
```

## Database Features

### User Management
- **Multi-role system**: Patient, Dentist, Nurse, Receptionist, Clinic Manager, IT Support
- **Secure authentication**: Encrypted passwords, JWT tokens
- **Profile management**: User profiles with personal information

### Appointment System
- **Status tracking**: Pending, Approved, Confirmed, In Progress, Completed, Cancelled
- **Doctor assignment**: Assign specific dentists to appointments
- **Medical history**: Store patient medical information

### Treatment Records
- **Comprehensive notes**: Detailed treatment documentation
- **Prescriptions**: Medication and treatment prescriptions
- **Scans summary**: Test results and scan summaries
- **Confirmation system**: Treatment confirmation workflow

### Staff Management
- **Dentist-Nurse assignments**: Flexible many-to-many relationships
- **Assignment tracking**: Who assigned whom and when
- **Active/inactive status**: Manage assignment lifecycle

### Patient Care
- **Vitals tracking**: Blood pressure, heart rate, temperature, weight, height
- **Health notes**: Additional health information
- **Update tracking**: Who updated what and when

### Notifications
- **System notifications**: Appointment reminders, status updates
- **Read/unread tracking**: Notification management
- **User-specific**: Targeted notifications per user

## Troubleshooting

### Common Issues

1. **Access Denied Error**
   ```
   Solution: Ensure you're running as MySQL root user or user with CREATE DATABASE privileges
   ```

2. **Database Already Exists**
   ```sql
   -- Drop existing database if needed
   DROP DATABASE IF EXISTS dentassist_db;
   -- Then re-run the backup script
   ```

3. **User Already Exists**
   ```sql
   -- Drop existing user if needed
   DROP USER IF EXISTS 'dentassist_user'@'localhost';
   -- Then recreate the user
   ```

4. **Connection Issues**
   ```
   Solution: Check MySQL server is running and accessible
   - sudo systemctl status mysql
   - sudo systemctl start mysql
   ```

### Backup and Recovery

To create a backup of your data:
```bash
# Backup structure and data
mysqldump -u dentassist_user -p'DentAssist2025!' dentassist_db > dentassist_backup_$(date +%Y%m%d).sql

# Backup only data
mysqldump -u dentassist_user -p'DentAssist2025!' --no-create-info dentassist_db > dentassist_data_backup_$(date +%Y%m%d).sql
```

## Security Notes

- Change the default password `DentAssist2025!` in production
- Use SSL connections in production environments
- Regularly backup your database
- Monitor database access logs
- Keep MySQL server updated

## Support

If you encounter issues:
1. Check MySQL error logs
2. Verify all prerequisites are met
3. Ensure proper file permissions
4. Check network connectivity to MySQL server

---

**Note**: This database structure supports the complete DentAssist Management System with all features including user management, appointments, treatments, staff assignments, patient vitals, and notifications.