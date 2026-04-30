-- 027: Improve pricing precision and add missing fields
-- This migration increases numeric precision to handle professional IT pricing standards
-- and adds missing fields to quotation_items and invoice_items to match the frontend schema.

-- 0. Drop dependent views and columns that block column type alteration
-- These views are identified as blockers for altering quotation and invoice totals.
DROP VIEW IF EXISTS user_dashboard_metrics;
DROP VIEW IF EXISTS monthly_revenue;

-- Handle generated columns that depend on altered columns
-- In the remote database, amount_due is a generated column on invoices.
ALTER TABLE invoices DROP COLUMN IF EXISTS amount_due;

-- 1. Increase precision for Quotations
ALTER TABLE quotations 
  ALTER COLUMN subtotal TYPE numeric(20,4),
  ALTER COLUMN discount_value TYPE numeric(20,4),
  ALTER COLUMN tax_amount TYPE numeric(20,4),
  ALTER COLUMN total TYPE numeric(20,4);

-- 2. Update Quotation Items
ALTER TABLE quotation_items
  ALTER COLUMN quantity TYPE numeric(20,4),
  ALTER COLUMN unit_price TYPE numeric(20,4),
  ALTER COLUMN amount TYPE numeric(20,4),
  ADD COLUMN IF NOT EXISTS is_optional boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS billing_type text NOT NULL DEFAULT 'one-time',
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';

-- 3. Increase precision for Invoices
ALTER TABLE invoices
  ALTER COLUMN subtotal TYPE numeric(20,4),
  ALTER COLUMN discount_value TYPE numeric(20,4),
  ALTER COLUMN tax_amount TYPE numeric(20,4),
  ALTER COLUMN total TYPE numeric(20,4),
  ALTER COLUMN amount_paid TYPE numeric(20,4);

-- 4. Recreate generated column for Invoices
-- Re-adding amount_due as a generated column with the new precision
ALTER TABLE invoices ADD COLUMN amount_due numeric(20,4) GENERATED ALWAYS AS (total - amount_paid) STORED;

-- 5. Update Invoice Items
ALTER TABLE invoice_items
  ALTER COLUMN quantity TYPE numeric(20,4),
  ALTER COLUMN unit_price TYPE numeric(20,4),
  ALTER COLUMN amount TYPE numeric(20,4),
  ADD COLUMN IF NOT EXISTS billing_type text NOT NULL DEFAULT 'one-time',
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';

-- 6. Update Credit Notes
ALTER TABLE credit_notes
  ALTER COLUMN amount TYPE numeric(20,4);

-- 7. Update Payments
ALTER TABLE payments
  ALTER COLUMN amount TYPE numeric(20,4);

-- 8. Note on sections (jsonb)
-- JSONB numbers are arbitrary precision, so they don't strictly need a 'type change',
-- but the application logic has been updated to handle higher precision calculations.
