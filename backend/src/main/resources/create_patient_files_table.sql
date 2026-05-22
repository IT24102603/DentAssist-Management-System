-- Create patient_files table
CREATE TABLE IF NOT EXISTS patient_files (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id VARCHAR(10) NOT NULL,
    appointment_id BIGINT NULL,
    uploaded_by VARCHAR(10) NULL,
    file_name VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NULL,
    file_type VARCHAR(100) NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (patient_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_patient_files_patient_id (patient_id),
    INDEX idx_patient_files_appointment_id (appointment_id),
    INDEX idx_patient_files_uploaded_by (uploaded_by),
    INDEX idx_patient_files_created_at (created_at)
);
