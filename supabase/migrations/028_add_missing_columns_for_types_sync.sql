-- 028: Add all missing columns to match database.types.ts
-- Many columns were added outside of migrations. This migration brings
-- the schema in line with the generated types so remaining migrations can run.

-- ===================== CLIENTS =====================
ALTER TABLE clients ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS state text;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS postal_code text;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS website text;

-- ===================== QUOTATIONS =====================
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS template_id uuid REFERENCES templates(id) ON DELETE SET NULL;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS sections jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS theme jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS country_code text;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS converted_invoice_id uuid REFERENCES invoices(id) ON DELETE SET NULL;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS attachments jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS discount_amount numeric(20,4) NOT NULL DEFAULT 0;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS client_city text;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS client_company text;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS client_country text;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS client_postal_code text;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS client_state text;

-- ===================== INVOICES =====================
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS template_id uuid REFERENCES templates(id) ON DELETE SET NULL;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS is_recurring boolean NOT NULL DEFAULT false;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS overdue_since timestamptz;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_method text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_reference text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_instructions text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS recurring_end_date date;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS recurring_frequency text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS attachments jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS discount_amount numeric(20,4) NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_billing_address text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_city text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_company text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_country text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_postal_code text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_state text;

-- ===================== RECURRING_INVOICES =====================
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS last_generated_id uuid REFERENCES invoices(id) ON DELETE SET NULL;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'USD';
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS discount_type text;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS discount_value numeric(20,4) NOT NULL DEFAULT 0;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS due_date_offset integer NOT NULL DEFAULT 0;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS issue_day_of_month integer;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS notes text;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS subtotal numeric(20,4) NOT NULL DEFAULT 0;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS tax_rate numeric(5,2) NOT NULL DEFAULT 0;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS terms_and_conditions text;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS total numeric(20,4) NOT NULL DEFAULT 0;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS line_items jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE recurring_invoices ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

-- ===================== INVOICE_ITEMS =====================
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS billing_type text NOT NULL DEFAULT 'one-time';
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';

-- ===================== QUOTATION_ITEMS =====================
ALTER TABLE quotation_items ADD COLUMN IF NOT EXISTS is_optional boolean NOT NULL DEFAULT false;
ALTER TABLE quotation_items ADD COLUMN IF NOT EXISTS billing_type text NOT NULL DEFAULT 'one-time';
ALTER TABLE quotation_items ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';

-- ===================== CREDIT_NOTES =====================
ALTER TABLE credit_notes ADD COLUMN IF NOT EXISTS date date;

-- ===================== SETTINGS =====================
ALTER TABLE settings ADD COLUMN IF NOT EXISTS country_code text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS email_signature text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS footer_text text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS late_fee_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS late_fee_rate numeric(5,2) NOT NULL DEFAULT 0;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS late_fee_grace_days integer NOT NULL DEFAULT 0;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS reminder_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS reminder_days_before integer NOT NULL DEFAULT 3;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS quotation_next_number integer NOT NULL DEFAULT 1;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS invoice_next_number integer NOT NULL DEFAULT 1;
