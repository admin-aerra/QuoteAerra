-- 016: Add missing columns to settings table
-- This migration ensures all expected columns exist in the settings table

ALTER TABLE settings
ADD COLUMN IF NOT EXISTS default_due_days integer NOT NULL DEFAULT 30,
ADD COLUMN IF NOT EXISTS default_validity_days integer NOT NULL DEFAULT 30,
ADD COLUMN IF NOT EXISTS default_currency text NOT NULL DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS default_tax_rate numeric(5,2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS quotation_prefix text NOT NULL DEFAULT 'QT',
ADD COLUMN IF NOT EXISTS invoice_prefix text NOT NULL DEFAULT 'INV',
ADD COLUMN IF NOT EXISTS quotation_start_number integer NOT NULL DEFAULT 1,
ADD COLUMN IF NOT EXISTS invoice_start_number integer NOT NULL DEFAULT 1,
ADD COLUMN IF NOT EXISTS default_quotation_terms text,
ADD COLUMN IF NOT EXISTS default_invoice_terms text;
