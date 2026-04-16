-- 022: Final Supabase Advisor Fixes & RLS Performance Optimizations
-- Resolves remaining issues from Supabase Advisor and applies performance best practices.

-- ==============================================================================
-- PART 1: Restore Essential Indexes
-- Re-adds indexes for Foreign Keys and RLS columns that were dropped in 021.
-- According to Supabase best practices, FK and RLS columns should always be indexed
-- even if they are currently "low-use" to ensure performance as the database grows
-- and to maintain referential integrity check performance (CASCADE operations).
-- ==============================================================================

-- Restore Foreign Key indexes (flagged as 'unindexed_foreign_keys' in Advisor)
CREATE INDEX IF NOT EXISTS idx_quotations_client_id ON public.quotations(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON public.invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_share_tokens_user_id ON public.share_tokens(user_id);

-- Restore RLS indexes (dropped in 021 but mandatory for security/performance)
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_settings_user_id ON public.settings(user_id);

-- Restore lookup indexes (dropped in 021 but useful for entity tracking)
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_id ON public.audit_logs(entity_id);


-- ==============================================================================
-- PART 2: RLS Performance Optimizations
-- Wraps auth.uid() in a subquery (SELECT auth.uid()) to allow Postgres to
-- cache the result for the duration of the query, avoiding per-row function calls.
-- This can lead to 10x-100x performance improvements on large tables.
-- ==============================================================================

-- 1. Clients
DROP POLICY IF EXISTS "Users can view own clients" ON public.clients;
CREATE POLICY "Users can view own clients" ON public.clients FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own clients" ON public.clients;
CREATE POLICY "Users can insert own clients" ON public.clients FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own clients" ON public.clients;
CREATE POLICY "Users can update own clients" ON public.clients FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own clients" ON public.clients;
CREATE POLICY "Users can delete own clients" ON public.clients FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 2. Quotations
DROP POLICY IF EXISTS "Users can view own quotations" ON public.quotations;
CREATE POLICY "Users can view own quotations" ON public.quotations FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own quotations" ON public.quotations;
CREATE POLICY "Users can insert own quotations" ON public.quotations FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own quotations" ON public.quotations;
CREATE POLICY "Users can update own quotations" ON public.quotations FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own quotations" ON public.quotations;
CREATE POLICY "Users can delete own quotations" ON public.quotations FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 3. Quotation Items (Optimizing JOIN-based policy)
DROP POLICY IF EXISTS "Users can view own quotation items" ON public.quotation_items;
CREATE POLICY "Users can view own quotation items" ON public.quotation_items FOR SELECT USING (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_items.quotation_id AND quotations.user_id = (SELECT auth.uid())));
DROP POLICY IF EXISTS "Users can insert own quotation items" ON public.quotation_items;
CREATE POLICY "Users can insert own quotation items" ON public.quotation_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_items.quotation_id AND quotations.user_id = (SELECT auth.uid())));
DROP POLICY IF EXISTS "Users can update own quotation items" ON public.quotation_items;
CREATE POLICY "Users can update own quotation items" ON public.quotation_items FOR UPDATE USING (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_items.quotation_id AND quotations.user_id = (SELECT auth.uid())));
DROP POLICY IF EXISTS "Users can delete own quotation items" ON public.quotation_items;
CREATE POLICY "Users can delete own quotation items" ON public.quotation_items FOR DELETE USING (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_items.quotation_id AND quotations.user_id = (SELECT auth.uid())));

-- 4. Invoices
DROP POLICY IF EXISTS "Users can view own invoices" ON public.invoices;
CREATE POLICY "Users can view own invoices" ON public.invoices FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own invoices" ON public.invoices;
CREATE POLICY "Users can insert own invoices" ON public.invoices FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own invoices" ON public.invoices;
CREATE POLICY "Users can update own invoices" ON public.invoices FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own invoices" ON public.invoices;
CREATE POLICY "Users can delete own invoices" ON public.invoices FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 5. Invoice Items (Optimizing JOIN-based policy)
DROP POLICY IF EXISTS "Users can view own invoice items" ON public.invoice_items;
CREATE POLICY "Users can view own invoice items" ON public.invoice_items FOR SELECT USING (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = (SELECT auth.uid())));
DROP POLICY IF EXISTS "Users can insert own invoice items" ON public.invoice_items;
CREATE POLICY "Users can insert own invoice items" ON public.invoice_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = (SELECT auth.uid())));
DROP POLICY IF EXISTS "Users can update own invoice items" ON public.invoice_items;
CREATE POLICY "Users can update own invoice items" ON public.invoice_items FOR UPDATE USING (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = (SELECT auth.uid())));
DROP POLICY IF EXISTS "Users can delete own invoice items" ON public.invoice_items;
CREATE POLICY "Users can delete own invoice items" ON public.invoice_items FOR DELETE USING (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = (SELECT auth.uid())));

-- 6. Payments
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own payments" ON public.payments;
CREATE POLICY "Users can insert own payments" ON public.payments FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own payments" ON public.payments;
CREATE POLICY "Users can update own payments" ON public.payments FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own payments" ON public.payments;
CREATE POLICY "Users can delete own payments" ON public.payments FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 7. Recurring Invoices
DROP POLICY IF EXISTS "Users can view own recurring invoices" ON public.recurring_invoices;
CREATE POLICY "Users can view own recurring invoices" ON public.recurring_invoices FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own recurring invoices" ON public.recurring_invoices;
CREATE POLICY "Users can insert own recurring invoices" ON public.recurring_invoices FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own recurring invoices" ON public.recurring_invoices;
CREATE POLICY "Users can update own recurring invoices" ON public.recurring_invoices FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own recurring invoices" ON public.recurring_invoices;
CREATE POLICY "Users can delete own recurring invoices" ON public.recurring_invoices FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 8. Credit Notes
DROP POLICY IF EXISTS "Users can view own credit notes" ON public.credit_notes;
CREATE POLICY "Users can view own credit notes" ON public.credit_notes FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own credit notes" ON public.credit_notes;
CREATE POLICY "Users can insert own credit notes" ON public.credit_notes FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own credit notes" ON public.credit_notes;
CREATE POLICY "Users can update own credit notes" ON public.credit_notes FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own credit notes" ON public.credit_notes;
CREATE POLICY "Users can delete own credit notes" ON public.credit_notes FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 9. Templates
DROP POLICY IF EXISTS "Users can view own templates" ON public.templates;
CREATE POLICY "Users can view own templates" ON public.templates FOR SELECT USING ((SELECT auth.uid()) = user_id OR is_system = true);
DROP POLICY IF EXISTS "Users can insert own templates" ON public.templates;
CREATE POLICY "Users can insert own templates" ON public.templates FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own templates" ON public.templates;
CREATE POLICY "Users can update own templates" ON public.templates FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own templates" ON public.templates;
CREATE POLICY "Users can delete own templates" ON public.templates FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 10. Settings
DROP POLICY IF EXISTS "Users can view own settings" ON public.settings;
CREATE POLICY "Users can view own settings" ON public.settings FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own settings" ON public.settings;
CREATE POLICY "Users can insert own settings" ON public.settings FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can update own settings" ON public.settings;
CREATE POLICY "Users can update own settings" ON public.settings FOR UPDATE USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own settings" ON public.settings;
CREATE POLICY "Users can delete own settings" ON public.settings FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- 11. Audit Logs
DROP POLICY IF EXISTS "Users can view own audit logs" ON public.audit_logs;
CREATE POLICY "Users can view own audit logs" ON public.audit_logs FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own audit logs" ON public.audit_logs;
CREATE POLICY "Users can insert own audit logs" ON public.audit_logs FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

-- 12. Share Tokens
DROP POLICY IF EXISTS "Users can view own share tokens" ON public.share_tokens;
CREATE POLICY "Users can view own share tokens" ON public.share_tokens FOR SELECT USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can insert own share tokens" ON public.share_tokens;
CREATE POLICY "Users can insert own share tokens" ON public.share_tokens FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can delete own share tokens" ON public.share_tokens;
CREATE POLICY "Users can delete own share tokens" ON public.share_tokens FOR DELETE USING ((SELECT auth.uid()) = user_id);
