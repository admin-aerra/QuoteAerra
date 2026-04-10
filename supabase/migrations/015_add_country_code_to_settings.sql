-- 015: Add country_code to settings table
ALTER TABLE settings
ADD COLUMN IF NOT EXISTS country_code text NOT NULL DEFAULT 'US';
