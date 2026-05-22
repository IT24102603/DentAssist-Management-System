-- Add completion tracking columns to appointments table for automatic bill generation
ALTER TABLE appointments 
ADD COLUMN IF NOT EXISTS dentist_completed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS nurse_completed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS bill_generated BOOLEAN DEFAULT FALSE;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_completion ON appointments(dentist_completed, nurse_completed, bill_generated);




