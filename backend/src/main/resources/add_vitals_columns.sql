-- Add appointment_id and nurse_id columns to patient_vitals table
-- This script adds the missing columns that were added to the PatientVitals entity

ALTER TABLE patient_vitals 
ADD COLUMN appointment_id BIGINT NULL,
ADD COLUMN nurse_id VARCHAR(10) NULL;

-- Add index for better performance when querying by appointment_id
CREATE INDEX idx_patient_vitals_appointment_id ON patient_vitals(appointment_id);

-- Add index for better performance when querying by nurse_id
CREATE INDEX idx_patient_vitals_nurse_id ON patient_vitals(nurse_id);

-- Add foreign key constraint for appointment_id (optional, uncomment if you want referential integrity)
-- ALTER TABLE patient_vitals 
-- ADD CONSTRAINT fk_patient_vitals_appointment_id 
-- FOREIGN KEY (appointment_id) REFERENCES appointments(id);

-- Add foreign key constraint for nurse_id (optional, uncomment if you want referential integrity)
-- ALTER TABLE patient_vitals 
-- ADD CONSTRAINT fk_patient_vitals_nurse_id 
-- FOREIGN KEY (nurse_id) REFERENCES users(id);