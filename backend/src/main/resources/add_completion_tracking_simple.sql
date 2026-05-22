-- Add completion tracking columns to appointments table
-- Simple version for MySQL compatibility

-- Add dentist_completed column
ALTER TABLE appointments ADD COLUMN dentist_completed BOOLEAN DEFAULT FALSE;

-- Add nurse_completed column
ALTER TABLE appointments ADD COLUMN nurse_completed BOOLEAN DEFAULT FALSE;

-- Add bill_generated column
ALTER TABLE appointments ADD COLUMN bill_generated BOOLEAN DEFAULT FALSE;

-- Create index for better query performance
CREATE INDEX idx_appointments_completion ON appointments(dentist_completed, nurse_completed, bill_generated);

-- Verify
SELECT 'Columns added successfully!' AS Status;




