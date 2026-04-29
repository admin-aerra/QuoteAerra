-- 026: Add country_code to quotations table
ALTER TABLE quotations
ADD COLUMN IF NOT EXISTS country_code text;

-- Update existing quotations to default to US or from settings if possible
-- For now, just set a default for existing ones
UPDATE quotations SET country_code = 'US' WHERE country_code IS NULL;

-- Make it NOT NULL for future entries (optional, but good for consistency)
ALTER TABLE quotations ALTER COLUMN country_code SET DEFAULT 'US';
