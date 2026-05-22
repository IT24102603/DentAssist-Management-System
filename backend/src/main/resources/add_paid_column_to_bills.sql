-- Add paid column to bills table
ALTER TABLE bills 
ADD COLUMN paid BOOLEAN DEFAULT FALSE NOT NULL;

-- Add index for quick filtering of paid/unpaid bills
CREATE INDEX idx_bills_paid ON bills(paid);

-- Add index for clinic manager queries (confirmed but not paid)
CREATE INDEX idx_bills_confirmed_paid ON bills(confirmed, paid);




