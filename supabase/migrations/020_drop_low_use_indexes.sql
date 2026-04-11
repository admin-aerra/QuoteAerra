-- 020: Drop low-use indexes (Story 5.2)
-- Resolves Supabase Advisor warning: unused_indexes
--
-- Background:
--   These indexes are rarely used by the query planner and consume resources
--   during writes. We drop them to improve write performance and free storage.
--   Indexes required for RLS policies (user_id) are kept.

-- clients
DROP INDEX IF EXISTS idx_clients_email;
DROP INDEX IF EXISTS idx_clients_status;

-- templates
DROP INDEX IF EXISTS idx_templates_type;

-- quotations
DROP INDEX IF EXISTS idx_quotations_issue_date;
DROP INDEX IF EXISTS idx_quotations_client_id;

-- invoices
DROP INDEX IF EXISTS idx_invoices_issue_date;
DROP INDEX IF EXISTS idx_invoices_client_id;

-- credit_notes
DROP INDEX IF EXISTS idx_credit_notes_invoice;
DROP INDEX IF EXISTS idx_credit_notes_status;

-- audit_logs
DROP INDEX IF EXISTS idx_audit_logs_entity;
DROP INDEX IF EXISTS idx_audit_logs_entity_id;

-- activity_logs
DROP INDEX IF EXISTS idx_activity_logs_entity;
DROP INDEX IF EXISTS idx_activity_logs_share_token;

-- recurring_invoices
DROP INDEX IF EXISTS idx_recurring_invoices_next_due;

-- share_tokens
DROP INDEX IF EXISTS idx_share_tokens_expires_at;
