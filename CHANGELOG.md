# Changelog

All notable changes to QMaker will be documented in this file.

---

## [0.1.0] — QMaker Initial Release (Unreleased)

### Sprint 1: Foundation & Client Management
- **Rebranded** from shadcn-admin to QMaker (package.json, index.html, meta tags)
- **Removed** placeholder features: apps, chats, tasks, users
- **Removed** Clerk integration (isolated and optional)
- **Updated** sidebar navigation with QMaker-specific routes
- **Added** Supabase backend integration (`@supabase/supabase-js`)
- **Added** Supabase client module with auth helpers
- **Added** auth hooks (`useAuth`, `useAuthInitializer`)
- **Updated** auth store for Supabase (replaced cookie-based mock auth)
- **Connected** all auth forms (sign-in, sign-up, forgot-password) to Supabase
- **Added** route protection on all authenticated routes
- **Added** Client management module (CRUD, data table, search, filters)
- **Added** shared TypeScript types for all entities
- **Added** formatters utility (date, currency, phone, document numbers)
- **Added** shared Zod validation schemas
- **Added** reusable StatusBadge component
- **Removed** Display settings page

### Sprint 2: Quotation Management
- **Added** Quotation module with full CRUD
- **Added** dedicated full-page routes: `/quotations`, `/quotations/new`, `/quotations/$id`, `/quotations/$id/edit`, `/quotations/$id/preview`, `/quotations/$id/convert`
- **Added** multi-step quotation form with two-column layout (main form + sticky summary sidebar)
- **Added** line items table with auto-calculations (subtotal, discount, tax, total)
- **Added** client selector, tax selector, discount input components
- **Added** quotation status lifecycle (draft → sent → viewed → accepted/rejected → expired → converted)
- **Added** public quotation view (`/q/:token`) for unauthenticated access
- **Added** convert quotation to invoice page
- **Added** PDF generation utility (jspdf + jspdf-autotable)
- **Added** share dialog with clipboard copy
- **Added** document number generation utility (`QT-2026-XXXX` format)

### Sprint 3: Invoice & Payment Management
- **Added** Invoice module with full CRUD
- **Added** dedicated full-page routes: `/invoices`, `/invoices/new`, `/invoices/$id`, `/invoices/$id/edit`, `/invoices/$id/preview`, `/invoices/$id/payment`, `/invoices/aging`
- **Added** invoice form with two-column layout (reused quotation form patterns)
- **Added** payment terms quick-select (Due on Receipt, Net 7/15/30/60/90)
- **Added** record payment page with form (amount, date, method, notes)
- **Added** payment history table on invoice detail page
- **Added** auto-status update logic for payments (partial → paid)
- **Added** amount due calculations
- **Added** invoice PDF template
- **Added** payment receipt PDF generation
- **Added** public invoice view (`/i/:token`) with Pay Now button
- **Added** Recurring Invoices module (list, create, detail, edit)
- **Added** Credit Notes module (list, create, detail, edit)
- **Added** Accounts Receivable Aging Report (current, 1-30, 31-60, 61-90, 90+ days)

### Sprint 4: Dashboard, Polish & Production Readiness

#### 4.1 Dashboard — Real Metrics
- **Rebuilt** dashboard with real KPIs calculated from actual data (total revenue, pending quotations, overdue invoices, total clients)
- **Added** revenue bar chart (last 6 months)
- **Added** status distribution donut chart
- **Added** recent activity feed (combined quotations + invoices)
- **Added** top clients leaderboard
- **Added** upcoming deadlines tracker
- **Added** quick action buttons (New Quotation, New Invoice, New Client)
- **Added** date range filter (7d, 30d, 90d, all time)
- **Removed** placeholder tabs (Reports, Notifications)

#### 4.2 Document Templates
- **Added** Templates module with list and preview pages
- **Added** 6 built-in templates (Minimal, Professional, Bold × Quotations + Invoices)
- **Added** set default template functionality
- **Added** Templates to sidebar navigation

#### 4.3 Settings Overhaul
- **Rewrote** Profile settings (personal info + company information)
- **Added** General settings (document prefixes, starting numbers, default validity/due dates, currency, tax rate)
- **Rewrote** Account settings (language, timezone, password change)
- **Updated** Appearance settings (kept theme/font, added toast feedback + loading state)
- **Rewrote** Notifications settings (quotation views, payment received, overdue reminders)

#### 4.4 Audit Logs
- **Added** Audit Logs module with data table and detail dialog
- **Added** filters for entity type and action type
- **Extended** AuditLog type with entity_number, user_email, ip_address

#### 4.5 Performance Optimization
- **Removed** ~1.2MB of unused template images
- **Removed** 14+ unused component files via knip analysis
- **Cleaned up** 14 unused brand icon files
- **Verified** TanStack Router auto code splitting is working
- **Confirmed** query caching is properly configured

#### 4.6 Accessibility & UX Polish
- **Verified** keyboard navigation (shadcn/ui via Radix UI)
- **Verified** ARIA labels on all components
- **Verified** focus management (dialog trapping, SkipToMain)
- **Verified** WCAG AA color contrast
- **Verified** responsive design across all breakpoints
- **Added** DataTableSkeleton component for loading states
- **Added** EmptyState component for empty data views
- **Verified** error handling via React Query + error boundaries + toast

#### 4.7 Production Readiness
- **Updated** `.env.example` with all required variables
- **Enhanced** `netlify.toml` with security headers and cache config
- **Added** error tracking stub (Sentry) in `main.tsx`
- **Rewrote** `README.md` with QMaker documentation
- **Created** this `CHANGELOG.md` entry

---

## [v2.2.1] — shadcn-admin (Base Template)

Previous template changelog preserved above.
