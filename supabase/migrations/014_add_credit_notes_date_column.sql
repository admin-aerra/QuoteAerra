-- 014: Add missing date column to credit_notes
ALTER TABLE credit_notes
ADD COLUMN IF NOT EXISTS date date NOT NULL DEFAULT CURRENT_DATE;

-- Backfill existing rows with current date (they already have DEFAULT, but explicit)
UPDATE credit_notes
SET date = CURRENT_DATE
WHERE date IS NULL;
