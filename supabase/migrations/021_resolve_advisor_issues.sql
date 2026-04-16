-- 021: Resolve Supabase Advisor Security and Performance Issues

-- ==============================================================================
-- PART 1: Security Fixes - Views
-- Resolves 'security_definer_view' & 'auth_users_exposed'
-- Ensures views run under the permissions of the invoking user, not the creator.
-- ==============================================================================
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'user_dashboard_metrics' AND relkind = 'v') THEN
    ALTER VIEW user_dashboard_metrics SET (security_invoker = true);
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'monthly_revenue' AND relkind = 'v') THEN
    ALTER VIEW monthly_revenue SET (security_invoker = true);
  END IF;
END $$;


-- ==============================================================================
-- PART 2: Security Fixes - RLS Policies
-- Resolves 'rls_policy_always_true' for `audit_logs` and `activity_logs`.
-- Unrestricted INSERTs can bypass RLS protections and lead to log bloat/spoofing.
-- ==============================================================================
DO $$ 
BEGIN
  -- Drop permissive audit logs policy
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'audit_logs' 
    AND policyname = 'System can insert audit logs'
  ) THEN
    DROP POLICY "System can insert audit logs" ON audit_logs;
  END IF;

  -- Ensure standard application policy exists for audit_logs
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'audit_logs' 
    AND policyname = 'Users can insert own audit logs'
  ) THEN
    CREATE POLICY "Users can insert own audit logs"
      ON public.audit_logs FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;

  -- Drop permissive activity logs policy
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'activity_logs' 
    AND policyname = 'Anyone can insert activity logs'
  ) THEN
    DROP POLICY "Anyone can insert activity logs" ON activity_logs;
  END IF;

  -- Ensure standard application policy exists for activity_logs if table exists
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'activity_logs') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' 
      AND tablename = 'activity_logs' 
      AND policyname = 'Authenticators can insert activity logs'
    ) THEN
      CREATE POLICY "Authenticators can insert activity logs"
        ON public.activity_logs FOR INSERT
        WITH CHECK (auth.role() = 'authenticated');
    END IF;
  END IF;
END $$;


-- ==============================================================================
-- PART 3: Security Fixes - Function Search Paths
-- Resolves 'function_search_path_mutable'
-- Prevents function hijacking by explicitly setting search path to public.
-- ==============================================================================
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'expire_old_quotations') THEN
    ALTER FUNCTION expire_old_quotations() SET search_path = public;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'generate_document_number') THEN
    ALTER FUNCTION generate_document_number() SET search_path = public;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'convert_quotation_to_invoice') THEN
    ALTER FUNCTION convert_quotation_to_invoice() SET search_path = public;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
    ALTER FUNCTION update_updated_at_column() SET search_path = public;
  END IF;
END $$;


-- ==============================================================================
-- PART 4: Performance Fixes - Drop Unused Indexes
-- Resolves 'unused_index' warnings.
-- Removes zero-scan indexes to reduce INSERT/UPDATE overhead and storage size.
-- ==============================================================================

-- Quotations
DROP INDEX IF EXISTS idx_quotations_number;
DROP INDEX IF EXISTS idx_quotations_client_id;

-- Invoices
DROP INDEX IF EXISTS idx_invoices_number;
DROP INDEX IF EXISTS idx_invoices_client_id;

-- Recurring Invoices
DROP INDEX IF EXISTS idx_recurring_invoices_next_due;

-- Credit Notes
DROP INDEX IF EXISTS idx_credit_notes_status;

-- Settings
DROP INDEX IF EXISTS idx_settings_user_id;

-- Audit Logs
DROP INDEX IF EXISTS idx_audit_logs_user_id;
DROP INDEX IF EXISTS idx_audit_logs_entity;
DROP INDEX IF EXISTS idx_audit_logs_entity_id;

-- Share Tokens
DROP INDEX IF EXISTS idx_share_tokens_token;
DROP INDEX IF EXISTS idx_share_tokens_user_id;
DROP INDEX IF EXISTS idx_share_tokens_expires_at;

-- Activity Logs (if exist)
DROP INDEX IF EXISTS idx_activity_logs_share_token;
DROP INDEX IF EXISTS idx_activity_logs_created_at;
