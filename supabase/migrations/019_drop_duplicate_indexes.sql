-- 019: Drop duplicate indexes (Story 5.1)
-- Resolves Supabase Advisor warning: unused_indexes
--
-- Background:
--   These indexes are redundant because the columns already have UNIQUE constraints
--   (which automatically create indexes) or they are duplicates of other existing indexes.
--   Dropping them reduces storage and improves write performance.

-- 1. idx_invoices_client
--    Duplicate/Unused. The FK column is client_id, not client.
DROP INDEX IF EXISTS idx_invoices_client;

-- 2. idx_quotations_number
--    Redundant. The 'number' column has a UNIQUE constraint which already has an index.
DROP INDEX IF EXISTS idx_quotations_number;

-- 3. idx_invoices_number
--    Redundant. The 'number' column has a UNIQUE constraint which already has an index.
DROP INDEX IF EXISTS idx_invoices_number;

-- 4. idx_share_tokens_token
--    Redundant. The 'token' column has a UNIQUE constraint which already has an index.
DROP INDEX IF EXISTS idx_share_tokens_token;
