-- 017: Fix function search path vulnerabilities (Stories 1.1 & 1.2)
-- Resolves Supabase Advisor warning: function_search_path_mutable
--
-- Background:
--   Without a fixed search_path, an attacker with temporary object creation
--   privileges could create malicious functions/tables that shadow legitimate
--   ones, leading to privilege escalation or data exfiltration.
--
-- Remediation:
--   Add SET search_path = public to all functions to ensure they always
--   resolve to the public schema regardless of the caller's session search_path.

-- ============================================================================
-- Story 1.1: Fix update_updated_at_column function
-- ============================================================================
-- Generic trigger function that updates updated_at to now() on UPDATE.
-- Used by: clients, quotations, invoices, settings, recurring_invoices, credit_notes
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Story 1.2: Fix application-specific functions (8 functions)
-- ============================================================================
-- Note: We use DO blocks with existence checks because ALTER FUNCTION fails
-- if the function doesn't exist. This handles both local dev and production
-- environments where functions may or may not be present.
-- ============================================================================

-- 1. handle_new_user
-- Trigger function for user creation (likely tied to auth.users inserts)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'handle_new_user' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION handle_new_user() SET search_path = public;
  END IF;
END $$;

-- 2. generate_document_number
-- Used for auto-numbering documents (invoices, quotations, etc.)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'generate_document_number' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION generate_document_number() SET search_path = public;
  END IF;
END $$;

-- 3. convert_quotation_to_invoice
-- Converts quotations to invoices
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'convert_quotation_to_invoice' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION convert_quotation_to_invoice() SET search_path = public;
  END IF;
END $$;

-- 4. update_invoice_after_payment
-- Updates invoice state after payment is recorded
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'update_invoice_after_payment' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION update_invoice_after_payment() SET search_path = public;
  END IF;
END $$;

-- 5. update_invoice_after_payment_change
-- Updates invoice state after payment is modified
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'update_invoice_after_payment_change' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION update_invoice_after_payment_change() SET search_path = public;
  END IF;
END $$;

-- 6. mark_overdue_invoices
-- Marks overdue invoices (likely called by cron job)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'mark_overdue_invoices' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION mark_overdue_invoices() SET search_path = public;
  END IF;
END $$;

-- 7. expire_old_quotations
-- Expires old quotations (likely called by cron job)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'expire_old_quotations' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION expire_old_quotations() SET search_path = public;
  END IF;
END $$;

-- 8. log_audit_entry
-- Audit logging helper function
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'log_audit_entry' 
    AND pronargs = 0
  ) THEN
    ALTER FUNCTION log_audit_entry() SET search_path = public;
  END IF;
END $$;
