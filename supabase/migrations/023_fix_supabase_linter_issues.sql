-- 023: Resolve Supabase Linter Performance & Multiple Policy Issues
-- This migration addresses "auth_rls_initplan" (suboptimal function calls)
-- and "multiple_permissive_policies" (redundant policies) as reported by the Supabase Linter.

-- ==============================================================================
-- 1. PROFILES (if exists)
-- ==============================================================================
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'profiles') THEN
    DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
    DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
    DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

    -- Profiles usually use 'id' as the user identifier
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'id') THEN
      EXECUTE 'CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING ((SELECT auth.uid()) = id)';
      EXECUTE 'CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING ((SELECT auth.uid()) = id)';
      EXECUTE 'CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK ((SELECT auth.uid()) = id)';
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'user_id') THEN
      EXECUTE 'CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING ((SELECT auth.uid()) = user_id)';
      EXECUTE 'CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING ((SELECT auth.uid()) = user_id)';
      EXECUTE 'CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id)';
    END IF;
  END IF;
END $$;

-- ==============================================================================
-- 2. CLIENTS
-- ==============================================================================
-- Drop redundant and variations
DROP POLICY IF EXISTS "Users can manage their own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can delete own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can update own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can insert own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can view own clients" ON public.clients;

-- Re-create optimized specific policies
CREATE POLICY "Users can view own clients" ON public.clients FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own clients" ON public.clients FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own clients" ON public.clients FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own clients" ON public.clients FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 3. AUDIT LOGS
-- ==============================================================================
-- Drop redundant variations
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Users can view own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Users can insert own audit logs" ON public.audit_logs;

-- Re-create optimized specific policies
CREATE POLICY "Users can view own audit logs" ON public.audit_logs FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own audit logs" ON public.audit_logs FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 4. ACTIVITY LOGS (if exists)
-- ==============================================================================
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'activity_logs') THEN
    DROP POLICY IF EXISTS "Users can view activity for their entities" ON public.activity_logs;
    DROP POLICY IF EXISTS "Authenticators can insert activity logs" ON public.activity_logs;

    -- Check for column ownership model
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'activity_logs' AND column_name = 'user_id') THEN
      EXECUTE 'CREATE POLICY "Users can view activity for their entities" ON public.activity_logs FOR SELECT USING ((SELECT auth.uid()) = user_id)';
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'activity_logs' AND column_name = 'owner_id') THEN
      EXECUTE 'CREATE POLICY "Users can view activity for their entities" ON public.activity_logs FOR SELECT USING ((SELECT auth.uid()) = owner_id)';
    ELSE
      -- If no clear owner column, allow authenticated users to view
      EXECUTE 'CREATE POLICY "Users can view activity for their entities" ON public.activity_logs FOR SELECT USING ((SELECT auth.uid()) IS NOT NULL)';
    END IF;

    EXECUTE 'CREATE POLICY "Authenticators can insert activity logs" ON public.activity_logs FOR INSERT WITH CHECK ((SELECT auth.role()) = ''authenticated'')';
  END IF;
END $$;

-- ==============================================================================
-- 5. QUOTATIONS
-- ==============================================================================
-- Drop redundant and public variations
DROP POLICY IF EXISTS "Users can manage their own quotations" ON public.quotations;
DROP POLICY IF EXISTS "Public can view shared quotations" ON public.quotations;
DROP POLICY IF EXISTS "Users can view own quotations" ON public.quotations;
DROP POLICY IF EXISTS "Users can insert own quotations" ON public.quotations;
DROP POLICY IF EXISTS "Users can update own quotations" ON public.quotations;
DROP POLICY IF EXISTS "Users can delete own quotations" ON public.quotations;

-- Combined SELECT policy to resolve multiple permissive policies warning
CREATE POLICY "Users can view own or shared quotations" ON public.quotations 
FOR SELECT USING ((SELECT auth.uid()) = user_id OR share_token IS NOT NULL);

CREATE POLICY "Users can insert own quotations" ON public.quotations FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own quotations" ON public.quotations FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own quotations" ON public.quotations FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 6. INVOICES
-- ==============================================================================
-- Drop redundant and public variations
DROP POLICY IF EXISTS "Users can manage their own invoices" ON public.invoices;
DROP POLICY IF EXISTS "Public can view shared invoices" ON public.invoices;
DROP POLICY IF EXISTS "Users can view own invoices" ON public.invoices;
DROP POLICY IF EXISTS "Users can insert own invoices" ON public.invoices;
DROP POLICY IF EXISTS "Users can update own invoices" ON public.invoices;
DROP POLICY IF EXISTS "Users can delete own invoices" ON public.invoices;

-- Combined SELECT policy to resolve multiple permissive policies warning
CREATE POLICY "Users can view own or shared invoices" ON public.invoices 
FOR SELECT USING ((SELECT auth.uid()) = user_id OR share_token IS NOT NULL);

CREATE POLICY "Users can insert own invoices" ON public.invoices FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own invoices" ON public.invoices FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own invoices" ON public.invoices FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 7. PAYMENTS
-- ==============================================================================
-- Drop redundant
DROP POLICY IF EXISTS "Users can manage their own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can delete own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can update own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can insert own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;

-- Re-create optimized specific policies
CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own payments" ON public.payments FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own payments" ON public.payments FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own payments" ON public.payments FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 8. RECURRING INVOICES
-- ==============================================================================
-- Drop redundant
DROP POLICY IF EXISTS "Users can manage their own recurring invoices" ON public.recurring_invoices;
DROP POLICY IF EXISTS "Users can delete own recurring invoices" ON public.recurring_invoices;
DROP POLICY IF EXISTS "Users can update own recurring invoices" ON public.recurring_invoices;
DROP POLICY IF EXISTS "Users can insert own recurring invoices" ON public.recurring_invoices;
DROP POLICY IF EXISTS "Users can view own recurring invoices" ON public.recurring_invoices;

-- Re-create optimized specific policies
CREATE POLICY "Users can view own recurring invoices" ON public.recurring_invoices FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own recurring invoices" ON public.recurring_invoices FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own recurring invoices" ON public.recurring_invoices FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own recurring invoices" ON public.recurring_invoices FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 9. CREDIT NOTES
-- ==============================================================================
-- Drop redundant
DROP POLICY IF EXISTS "Users can manage their own credit notes" ON public.credit_notes;
DROP POLICY IF EXISTS "Users can delete own credit notes" ON public.credit_notes;
DROP POLICY IF EXISTS "Users can update own credit notes" ON public.credit_notes;
DROP POLICY IF EXISTS "Users can insert own credit notes" ON public.credit_notes;
DROP POLICY IF EXISTS "Users can view own credit notes" ON public.credit_notes;

-- Re-create optimized specific policies
CREATE POLICY "Users can view own credit notes" ON public.credit_notes FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own credit notes" ON public.credit_notes FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own credit notes" ON public.credit_notes FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own credit notes" ON public.credit_notes FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 10. TEMPLATES
-- ==============================================================================
-- Drop redundant variations
DROP POLICY IF EXISTS "Users can manage their own templates" ON public.templates;
DROP POLICY IF EXISTS "Users can view system and own templates" ON public.templates;
DROP POLICY IF EXISTS "Users can view own and system templates" ON public.templates;
DROP POLICY IF EXISTS "Users can view own templates" ON public.templates;
DROP POLICY IF EXISTS "Users can insert own templates" ON public.templates;
DROP POLICY IF EXISTS "Users can update own templates" ON public.templates;
DROP POLICY IF EXISTS "Users can delete own templates" ON public.templates;

-- Combined SELECT policy (system templates + own templates)
CREATE POLICY "Users can view own or system templates" ON public.templates 
FOR SELECT USING ((SELECT auth.uid()) = user_id OR is_system = true);

CREATE POLICY "Users can insert own templates" ON public.templates FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own templates" ON public.templates FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own templates" ON public.templates FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 11. SETTINGS
-- ==============================================================================
-- Drop redundant
DROP POLICY IF EXISTS "Users can manage their own settings" ON public.settings;
DROP POLICY IF EXISTS "Users can delete own settings" ON public.settings;
DROP POLICY IF EXISTS "Users can update own settings" ON public.settings;
DROP POLICY IF EXISTS "Users can insert own settings" ON public.settings;
DROP POLICY IF EXISTS "Users can view own settings" ON public.settings;

-- Re-create optimized specific policies
CREATE POLICY "Users can view own settings" ON public.settings FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own settings" ON public.settings FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own settings" ON public.settings FOR UPDATE USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own settings" ON public.settings FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- 12. SHARE TOKENS
-- ==============================================================================
-- Drop redundant variations
DROP POLICY IF EXISTS "Public can lookup valid share tokens" ON public.share_tokens;
DROP POLICY IF EXISTS "Users can view own share tokens" ON public.share_tokens;
DROP POLICY IF EXISTS "Users can insert own share tokens" ON public.share_tokens;
DROP POLICY IF EXISTS "Users can delete own share tokens" ON public.share_tokens;

-- Combined SELECT policy (public lookup + own view)
CREATE POLICY "Users can view own or valid share tokens" ON public.share_tokens 
FOR SELECT USING ((SELECT auth.uid()) = user_id OR expires_at IS NULL OR expires_at > now());

CREATE POLICY "Users can insert own share tokens" ON public.share_tokens FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own share tokens" ON public.share_tokens FOR DELETE USING ((SELECT auth.uid()) = user_id);
