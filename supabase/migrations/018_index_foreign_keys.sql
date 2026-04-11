-- 018: Index unindexed foreign keys (Story 4.1)
-- Resolves Supabase Advisor warning: unindexed_foreign_keys
--
-- Background:
--   Foreign keys without indexes cause full table scans during JOIN operations
--   and when verifying referential integrity on UPDATE/DELETE of the referenced row.
--
-- Technical Note:
--   We use IF NOT EXISTS instead of CONCURRENTLY because Supabase CLI migrations
--   run inside a transaction block, and PostgreSQL does not support CONCURRENTLY
--   within a transaction.

-- 1. invoices -> quotations (source_quotation_id)
CREATE INDEX IF NOT EXISTS idx_invoices_source_quotation_id
  ON invoices(source_quotation_id);

-- 2. invoices -> templates (template_id)
CREATE INDEX IF NOT EXISTS idx_invoices_template_id
  ON invoices(template_id);

-- 3. quotations -> templates (template_id)
CREATE INDEX IF NOT EXISTS idx_quotations_template_id
  ON quotations(template_id);

-- 4. recurring_invoices -> invoices (last_generated_id)
CREATE INDEX IF NOT EXISTS idx_recurring_invoices_last_generated_id
  ON recurring_invoices(last_generated_id);
