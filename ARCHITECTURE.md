# QMaker - Quotation & Invoice Management System
## Comprehensive Architecture & System Design

**Version:** 1.0  
**Date:** 08-Apr-2026  
**Status:** Draft

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture Principles](#2-architecture-principles)
3. [Technical Stack](#3-technical-stack)
4. [Module Specifications](#4-module-specifications)
   - 4.1 [User Authentication Module](#41-user-authentication-module)
   - 4.2 [Dashboard Module](#42-dashboard-module)
   - 4.3 [Quotation Module](#43-quotation-module)
   - 4.4 [Invoice Module](#44-invoice-module)
5. [Database Schema (Supabase)](#5-database-schema-supabase)
6. [UI Component Architecture](#6-ui-component-architecture)
7. [User Flows](#7-user-flows)
8. [API Design](#8-api-design)
9. [Security Considerations](#9-security-considerations)
10. [Implementation Roadmap](#10-implementation-roadmap)
11. [Potential Challenges & Mitigation](#11-potential-challenges--mitigation)

---

## 1. System Overview

### 1.1 Purpose

QMaker is a comprehensive web application designed to streamline the creation, management, and tracking of business quotations and invoices. The system provides an intuitive interface for businesses to generate professional documents, track payment statuses, and maintain client relationships.

### 1.2 Core Objectives

- **Efficiency:** Reduce document creation time with templates and automation
- **Accuracy:** Minimize errors with real-time calculations and validation
- **Visibility:** Provide clear insights into business metrics via dashboard analytics
- **Professionalism:** Generate polished, branded documents
- **Scalability:** Support growing business needs with robust architecture

### 1.3 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                     Client Layer                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │          Next.js 16 (App Router)                  │  │
│  │  ┌─────────────┐  ┌──────────┐  ┌─────────────┐  │  │
│  │  │   Pages/    │  │  Hooks   │  │    Utils    │  │  │
│  │  │   Routes    │  │          │  │             │  │  │
│  │  └─────────────┘  └──────────┘  └─────────────┘  │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │   Shadcn/UI Components (packages/ui)        │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS / REST + WebSockets
┌────────────────────────┴────────────────────────────────┐
│                   Backend Layer                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │              Supabase Platform                    │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │  │
│  │  │PostgreSQL│  │   Auth   │  │  Real-time    │  │  │
│  │  │ Database │  │  System  │  │  Subscriptions│  │  │
│  │  └──────────┘  └──────────┘  └───────────────┘  │  │
│  │  ┌──────────┐  ┌──────────┐                      │  │
│  │  │  Storage │  │Edge Func-│                      │  │
│  │  │  (PDFs,  │  │  tions   │                      │  │
│  │  │  Images) │  │(Optional)│                      │  │
│  │  └──────────┘  └──────────┘                      │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Architecture Principles

### 2.1 Design Principles

1. **Separation of Concerns:** Clear boundaries between UI, business logic, and data layers
2. **Type Safety:** End-to-end TypeScript with strict mode enabled
3. **Component Reusability:** Shared UI components via `@workspace/ui` package
4. **Real-time Updates:** Leverage Supabase real-time subscriptions for live data
5. **Responsive Design:** Mobile-first approach supporting all screen sizes
6. **Accessibility:** WCAG 2.1 AA compliance for inclusive UX

### 2.2 Monorepo Structure

```
client/
├── apps/
│   └── web/                      # Next.js application
│       ├── app/                  # App Router routes
│       │   ├── (auth)/           # Auth route group
│       │   ├── (dashboard)/      # Dashboard route group
│       │   ├── (quotations)/     # Quotation route group
│       │   ├── (invoices)/       # Invoice route group
│       │   └── layout.tsx        # Root layout
│       ├── components/           # App-specific components
│       ├── hooks/                # Custom React hooks
│       └── lib/                  # Utilities, validators, API clients
│
├── packages/
│   ├── ui/                       # Shared UI components
│   │   └── src/
│   │       ├── components/       # shadcn/ui components
│   │       │   ├── quotation/    # Quotation-specific components
│   │       │   ├── invoice/      # Invoice-specific components
│   │       │   └── dashboard/    # Dashboard components
│   │       ├── hooks/            # Shared hooks
│   │       └── lib/              # Shared utilities
│   ├── eslint-config/            # Shared ESLint config
│   └── typescript-config/        # Shared TS config
```

---

## 3. Technical Stack

### 3.1 Frontend

| Technology        | Version | Purpose                           |
|-------------------|---------|-----------------------------------|
| Next.js           | 16      | React framework (App Router)      |
| React             | 19      | UI library                        |
| TypeScript        | 5.9     | Type safety                       |
| Tailwind CSS      | 4       | Utility-first styling             |
| shadcn/ui         | Latest  | Component system (Radix UI)       |
| Phosphor Icons    | Latest  | Icon library                      |
| Geist Font        | Latest  | Primary typeface                  |
| next-themes       | Latest  | Dark/light mode                   |
| Turborepo         | Latest  | Monorepo build system             |
| Bun               | 1.1+    | Package manager & runtime         |

### 3.2 Backend & Infrastructure

| Technology        | Purpose                                       |
|-------------------|-----------------------------------------------|
| Supabase Auth     | User authentication (email, OAuth, magic links)|
| Supabase Database | PostgreSQL with Row Level Security (RLS)      |
| Supabase Storage  | File storage (PDF exports, company logos)     |
| Supabase Realtime | WebSocket-based live data updates             |
| Supabase Edge Functions | Server-side PDF generation (optional)   |

### 3.3 Key Libraries (To Be Added)

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.x",
    "@hookform/resolvers": "^3.x",
    "zod": "^3.x",
    "react-hook-form": "^7.x",
    "@tanstack/react-table": "^8.x",
    "date-fns": "^3.x",
    "jspdf": "^2.x",
    "jspdf-autotable": "^3.x",
    "@dnd-kit/core": "^6.x",
    "nuqs": "^1.x",
    "sonner": "^1.x"
  }
}
```

---

## 4. Module Specifications

### 4.1 User Authentication Module

#### 4.1.1 Overview

Secure authentication system managing user registration, login, and session management with support for multiple authentication methods.

#### 4.1.2 Features

- **Email/Password Authentication:** Traditional credential-based login
- **Magic Link Authentication:** Passwordless login via email
- **OAuth Integration:** Google, GitHub (optional)
- **Session Management:** Persistent sessions with configurable expiry
- **Password Reset:** Secure password recovery flow
- **Email Verification:** Account verification via email confirmation
- **Multi-Organization Support:** Users can belong to multiple teams (future)

#### 4.1.3 Screens

| Screen                  | Route          | Description                          |
|-------------------------|----------------|--------------------------------------|
| Login                   | `/login`       | Credential entry and OAuth options   |
| Sign Up                 | `/signup`      | New user registration                |
| Forgot Password         | `/forgot-password` | Password reset request form    |
| Reset Password          | `/reset-password` | New password entry (from email link)|
| Verify Email            | `/verify-email`    | Email confirmation pending state |
| Invitation Accept       | `/invite/[token]`  | Accept team invitation (future)  |

#### 4.1.4 Components

```typescript
// Authentication Components
- AuthForm          // Base form wrapper with validation
- LoginForm         // Email/password + OAuth buttons
- SignupForm        // Registration form with validation
- ForgotPasswordForm// Email input for password reset
- ResetPasswordForm // New password entry
- OAuthButtons      // Social login button group
- AuthLayout        // Centered card layout with branding
- EmailVerification // Pending verification state display
```

#### 4.1.5 User Flow

```
┌─────────────┐
│   Visitor   │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌──────────────┐
│   Landing   │────▶│   Sign Up    │
│    Page     │     │    Form      │
└─────────────┘     └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  Verify Email│◀─── Email link click
                    └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │   Dashboard  │
                    └──────────────┘

┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Return    │────▶│    Login     │────▶│   Dashboard  │
│   User      │     │    Form      │     │              │
└─────────────┘     └──────────────┘     └──────────────┘
```

#### 4.1.6 Supabase Integration

```typescript
// Auth utilities
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Sign up
await supabase.auth.signUp({
  email,
  password,
  options: {
    emailRedirectTo: `${window.location.origin}/auth/callback`
  }
})

// Sign in
await supabase.auth.signInWithPassword({ email, password })

// Magic link
await supabase.auth.signInWithOtp({ email })

// OAuth
await supabase.auth.signInWithOAuth({ provider: 'google' })
```

#### 4.1.7 Security Considerations

- Row Level Security (RLS) policies on all tables
- JWT token management with automatic refresh
- CSRF protection via SameSite cookies
- Rate limiting on auth endpoints (Supabase built-in)
- Secure password requirements (min 8 chars, complexity)

---

### 4.2 Dashboard Module

#### 4.2.1 Overview

Central hub providing at-a-glance business metrics, recent activity, and quick actions for efficient navigation.

#### 4.2.2 Features

- **KPI Cards:** Key metrics (total revenue, pending quotes, overdue invoices)
- **Revenue Chart:** Monthly/yearly revenue visualization
- **Recent Activity:** Latest quotations and invoices
- **Quick Actions:** Create new quotation/invoice shortcuts
- **Status Distribution:** Pie chart of document statuses
- **Top Clients:** Client ranking by revenue (optional)
- **Calendar View:** Upcoming due dates and follow-ups

#### 4.2.3 Screens

| Screen                  | Route          | Description                          |
|-------------------------|----------------|--------------------------------------|
| Dashboard Home          | `/dashboard`   | Main overview with all widgets       |
| Dashboard (Analytics)   | `/dashboard/analytics` | Detailed analytics view    |

#### 4.2.4 Components

```typescript
// Dashboard Components
- DashboardLayout         // Main layout with sidebar + header
- DashboardHeader         // Page title, date range picker, actions
- KPICard                 // Metric display card with trend indicator
- RevenueChart            // Line/bar chart (recharts)
- StatusPieChart          // Status distribution chart
- RecentActivityTable     // Recent documents table
- QuickActionsBar         // Shortcut buttons
- UpcomingDeadlines       // Calendar-based deadline list
- ClientLeaderboard       // Top clients by revenue (optional)
```

#### 4.2.5 Dashboard Layout Structure

```
┌────────────────────────────────────────────────────────────┐
│  Sidebar Navigation (collapsible)                          │
│  ┌──────┐  ┌──────────────────────────────────────────┐    │
│  │ Logo │  │  Header: Title, Search, Notifications    │    │
│  └──────┘  └──────────────────────────────────────────┘    │
│  ┌──────┐  ┌──────────────────────────────────────────┐    │
│  │ Dash │  │  ┌────┐ ┌────┐ ┌────┐ ┌────┐            │    │
│  │ Quot │  │  │KPI1│ │KPI2│ │KPI3│ │KPI4│            │    │
│  │ Inv  │  │  └────┘ └────┘ └────┘ └────┘            │    │
│  │ Set  │  │  ┌─────────────────┐ ┌────────────────┐  │    │
│  │      │  │  │  Revenue Chart  │ │ Status Chart   │  │    │
│  └──────┘  │  └─────────────────┘ └────────────────┘  │    │
│            │  ┌──────────────────────────────────┐    │    │
│            │  │    Recent Activity Table         │    │    │
│            │  └──────────────────────────────────┘    │    │
│            └──────────────────────────────────────────┘    │
└────────────────────────────────────────────────────────────┘
```

#### 4.2.6 Data Requirements

```typescript
interface DashboardMetrics {
  totalRevenue: {
    current: number
    previous: number
    trend: number // percentage
  }
  pendingQuotations: {
    count: number
    totalValue: number
  }
  overdueInvoices: {
    count: number
    totalValue: number
  }
  paidThisMonth: {
    amount: number
    count: number
  }
  revenueByMonth: Array<{
    month: string
    revenue: number
  }>
  statusDistribution: Array<{
    status: string
    count: number
  }>
  recentDocuments: Array<{
    id: string
    type: 'quotation' | 'invoice'
    number: string
    client: string
    amount: number
    status: string
    createdAt: string
  }>
}
```

#### 4.2.7 Supabase Queries

```sql
-- KPI: Total revenue (paid invoices)
SELECT SUM(total_amount) as total_revenue
FROM invoices
WHERE user_id = auth.uid()
  AND status = 'paid'

-- KPI: Pending quotations
SELECT COUNT(*), SUM(total) as pending_value
FROM quotations
WHERE user_id = auth.uid()
  AND status = 'pending'

-- Revenue by month
SELECT 
  DATE_TRUNC('month', created_at) as month,
  SUM(total_amount) as revenue
FROM invoices
WHERE user_id = auth.uid()
  AND status = 'paid'
GROUP BY month
ORDER BY month DESC
LIMIT 12

-- Status distribution
SELECT status, COUNT(*) as count
FROM invoices
WHERE user_id = auth.uid()
GROUP BY status

-- Recent documents
SELECT id, type, number, client_name, total_amount as amount, status, created_at
FROM (
  SELECT 'invoice' as type, id, number, client_name, total_amount, status, created_at
  FROM invoices WHERE user_id = auth.uid()
  UNION ALL
  SELECT 'quotation' as type, id, number, client_name, total as amount, status, created_at
  FROM quotations WHERE user_id = auth.uid()
) combined
ORDER BY created_at DESC
LIMIT 10
```

---

### 4.3 Quotation Module

#### 4.3.1 Overview

Comprehensive quotation management system enabling creation, customization, sending, and tracking of business quotations.

#### 4.3.2 Features

- **Quotation Creation:** Multi-step form with live preview
- **Template System:** Pre-built templates for different industries
- **Line Items:** Dynamic item list with auto-calculations
- **Tax Management:** Multiple tax rates (GST, VAT, Sales Tax)
- **Discounts:** Percentage and fixed-amount discounts
- **Currency Support:** Multi-currency with exchange rates
- **PDF Export:** Professional PDF generation
- **Email Integration:** Send quotations directly via email
- **Status Tracking:** Draft → Sent → Viewed → Accepted/Rejected → Expired
- **Version Control:** Track revisions and updates
- **Client Management:** CRM-lite for quotation recipients
- **Validity Period:** Expiration date tracking
- **Terms & Conditions:** Customizable T&C per quotation
- **Attachments:** File attachments (specs, brochures)
- **Digital Signature:** E-signature support (future)
- **Conversion to Invoice:** One-click conversion

#### 4.3.3 Screens

| Screen                    | Route                        | Description                      |
|---------------------------|------------------------------|----------------------------------|
| Quotation List            | `/quotations`                | All quotations with filters      |
| Create Quotation          | `/quotations/new`            | New quotation form               |
| Edit Quotation            | `/quotations/[id]/edit`      | Edit existing quotation          |
| View Quotation            | `/quotations/[id]`           | Read-only view + actions         |
| Quotation Preview         | `/quotations/[id]/preview`   | Full-screen preview (PDF-like)   |
| Quotation Settings        | `/quotations/settings`       | Default templates, numbering     |
| Public Quotation View     | `/q/[share_token]`           | Client-facing view (no auth)     |

#### 4.3.4 Components

```typescript
// Quotation Components
- QuotationLayout              // List/detail layout wrapper
- QuotationTable               // Data table with sorting/filtering
- QuotationFilters             // Advanced filter panel
- QuotationForm                // Multi-step creation form
  ├── ClientSelector           // Client search/creation
  ├── LineItemsTable           // Editable line items
  ├── TaxSelector              // Tax rate configuration
  ├── DiscountInput            // Discount entry
  ├── TemplateSelector         // Template picker
  ├── TermsEditor              // T&C rich text editor
  └── LivePreview              // Real-time preview panel
- QuotationCard                // Summary card for list view
- QuotationStatusBadge         // Status indicator with color
- QuotationActions             // Action buttons (edit, send, duplicate)
- QuotationPreview             // Full-screen preview
- QuotationPDF                 // PDF template for export
- ShareDialog                  // Generate share link
- ConvertToInvoiceDialog       // Conversion confirmation
- QuotationTimeline            // Status change history
```

#### 4.3.5 Quotation Creation Flow

```
┌──────────────┐
│ Select Client│ ──── Search existing or create new
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Add Items    │ ──── Search catalog or manual entry
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Configure    │ ──── Taxes, discounts, validity
│   Details    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Add Terms &  │ ──── Optional notes and conditions
│   Notes      │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Review &     │ ──── Preview, save as draft, or send
│   Send       │
└──────────────┘
```

#### 4.3.6 Data Model

```typescript
interface Quotation {
  id: string
  user_id: string
  number: string              // Auto-generated: QT-2026-0001
  client_id: string
  client_name: string
  client_email: string
  client_address?: string
  
  // Dates
  issue_date: string
  valid_until: string
  
  // Financials
  subtotal: number
  discount_type: 'percentage' | 'fixed' | null
  discount_value: number
  tax_rate: number
  tax_amount: number
  total: number
  currency: string            // ISO 4217 code
  
  // Status
  status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected' | 'expired' | 'converted'
  
  // Content
  line_items: QuotationItem[]
  notes?: string
  terms_and_conditions?: string
  
  // Attachments
  attachments: string[]       // Storage URLs
  
  // Tracking
  sent_at?: string
  viewed_at?: string
  accepted_at?: string
  rejected_at?: string
  
  // Metadata
  template_id?: string
  version: number
  created_at: string
  updated_at: string
}

interface QuotationItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  tax_rate?: number
  amount: number              // Computed: quantity * unit_price
}
```

#### 4.3.7 Supabase Schema (Quotations)

```sql
-- Quotations table
CREATE TABLE quotations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  number VARCHAR(50) NOT NULL,
  client_id UUID REFERENCES clients(id),
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255),
  client_address TEXT,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_until DATE NOT NULL,
  subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
  discount_type VARCHAR(20) CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(15,2) DEFAULT 0,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  total DECIMAL(15,2) NOT NULL DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) NOT NULL DEFAULT 'draft' 
    CHECK (status IN ('draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired', 'converted')),
  notes TEXT,
  terms_and_conditions TEXT,
  template_id UUID REFERENCES templates(id),
  version INTEGER DEFAULT 1,
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, number)
);

-- Quotation line items (JSONB or separate table)
-- Option 1: JSONB column in quotations table (simpler)
ALTER TABLE quotations ADD COLUMN line_items JSONB NOT NULL DEFAULT '[]';

-- Option 2: Separate table (better for querying)
CREATE TABLE quotation_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quotation_id UUID REFERENCES quotations(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  amount DECIMAL(15,2) NOT NULL
);

-- Row Level Security
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own quotations"
  ON quotations
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Public can view shared quotations"
  ON quotations
  FOR SELECT
  USING (share_token IS NOT NULL AND valid_until > CURRENT_DATE);
```

---

### 4.4 Invoice Module

#### 4.4.1 Overview

Complete invoice management system for billing clients, tracking payments, and managing accounts receivable.

#### 4.4.2 Features

- **Invoice Creation:** Form-based creation with templates
- **Recurring Invoices:** Automated invoice generation
- **Payment Tracking:** Partial and full payment recording
- **Payment Methods:** Bank transfer, credit card, cash, check
- **Late Fee Calculation:** Automatic late fee computation
- **Payment Reminders:** Automated email reminders
- **Credit Notes:** Issue credits for refunds/adjustments
- **Multi-Currency:** Support for international billing
- **PDF Generation:** Professional invoice PDFs
- **Online Payments:** Stripe/PayPal integration (future)
- **Expense Linking:** Associate expenses with invoices
- **Invoice from Quotation:** Convert accepted quotes
- **Partial Invoicing:** Split quotations into multiple invoices
- **Payment Receipts:** Automatic receipt generation
- **Aging Reports:** Accounts receivable aging

#### 4.4.3 Screens

| Screen                    | Route                        | Description                      |
|---------------------------|------------------------------|----------------------------------|
| Invoice List              | `/invoices`                  | All invoices with filters        |
| Create Invoice            | `/invoices/new`              | New invoice form                 |
| Edit Invoice              | `/invoices/[id]/edit`        | Edit draft/unpaid invoice        |
| View Invoice              | `/invoices/[id]`             | Read-only view + actions         |
| Invoice Preview           | `/invoices/[id]/preview`     | Full-screen preview              |
| Record Payment            | `/invoices/[id]/payment`     | Payment entry form               |
| Invoice Settings          | `/invoices/settings`         | Defaults, numbering, reminders   |
| Public Invoice View       | `/i/[share_token]`           | Client-facing view + pay button  |

#### 4.4.4 Components

```typescript
// Invoice Components
- InvoiceLayout              // List/detail layout wrapper
- InvoiceTable               // Data table with sorting/filtering
- InvoiceFilters             // Advanced filter panel
- InvoiceForm                // Creation/edit form
  ├── ClientSelector         // Client search/creation
  ├── LineItemsTable         // Editable line items
  ├── PaymentMethodSelector  // Payment method config
  ├── TaxSelector            // Tax configuration
  └── LivePreview            // Real-time preview
- InvoiceCard                // Summary card for list view
- InvoiceStatusBadge         // Status indicator
- InvoiceActions             // Action buttons
- InvoicePreview             // Full-screen preview
- InvoicePDF                 // PDF template
- PaymentForm                // Record payment
- PaymentHistory             // Payment timeline
- PaymentReceipt             // Receipt PDF
- ReminderSettings           // Email reminder config
- RecurringInvoiceForm       // Recurring schedule setup
- AgingReport                // AR aging report
- CreditNoteForm             // Credit note creation
```

#### 4.4.5 Invoice Lifecycle

```
┌─────────┐
│  Draft  │ ──── Initial state, editable
└────┬────┘
     │
     ▼
┌─────────┐
│  Sent   │ ──── Sent to client, can still edit
└────┬────┘
     │
     ▼
┌─────────┐     ┌──────────┐
│ Partial ├────▶│   Paid   │ ──── Fully paid, locked
│  Paid   │     └──────────┘
└────┬────┘
     │              ┌──────────┐
     ├─────────────▶│ Overdue  │ ──── Past due date, unpaid
     │              └──────────┘
     │                    │
     │                    ▼
     │              ┌──────────┐
     ├─────────────▶│  Cancel  │ ──── Voided, cannot be changed
     │              └──────────┘
     │
     ▼
┌─────────┐
│Refunded │ ──── Payment returned, credit issued
└─────────┘
```

#### 4.4.6 Data Model

```typescript
interface Invoice {
  id: string
  user_id: string
  number: string              // Auto-generated: INV-2026-0001
  client_id: string
  client_name: string
  client_email: string
  client_address?: string
  client_billing_address?: string
  
  // Dates
  issue_date: string
  due_date: string
  paid_at?: string
  
  // Financials
  subtotal: number
  discount_type: 'percentage' | 'fixed' | null
  discount_value: number
  tax_rate: number
  tax_amount: number
  total: number
  amount_paid: number
  amount_due: number          // Computed: total - amount_paid
  currency: string
  
  // Status
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled' | 'refunded'
  
  // Content
  line_items: InvoiceItem[]
  notes?: string
  terms_and_conditions?: string
  
  // Payment
  payment_method?: string
  payment_reference?: string  // Transaction ID, check number
  
  // Recurring
  is_recurring: boolean
  recurring_frequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  recurring_end_date?: string
  last_generated_id?: string  // Link to last generated invoice
  
  // Links
  quotation_id?: string       // Source quotation
  credit_note_ids?: string[]  // Associated credit notes
  
  // Metadata
  template_id?: string
  created_at: string
  updated_at: string
}

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  tax_rate?: number
  amount: number
}

interface Payment {
  id: string
  invoice_id: string
  amount: number
  payment_date: string
  payment_method: 'bank_transfer' | 'credit_card' | 'cash' | 'check' | 'paypal' | 'stripe' | 'other'
  reference?: string
  notes?: string
  receipt_url?: string        // Storage URL of receipt
  created_at: string
}
```

#### 4.4.7 Supabase Schema (Invoices)

```sql
-- Invoices table
CREATE TABLE invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  number VARCHAR(50) NOT NULL,
  client_id UUID REFERENCES clients(id),
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255),
  client_address TEXT,
  client_billing_address TEXT,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
  discount_type VARCHAR(20) CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(15,2) DEFAULT 0,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  total DECIMAL(15,2) NOT NULL DEFAULT 0,
  amount_paid DECIMAL(15,2) DEFAULT 0,
  amount_due DECIMAL(15,2) GENERATED ALWAYS AS (total - amount_paid) STORED,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) NOT NULL DEFAULT 'draft' 
    CHECK (status IN ('draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled', 'refunded')),
  payment_method VARCHAR(50),
  payment_reference VARCHAR(100),
  notes TEXT,
  terms_and_conditions TEXT,
  is_recurring BOOLEAN DEFAULT false,
  recurring_frequency VARCHAR(20) CHECK (recurring_frequency IN ('weekly', 'monthly', 'quarterly', 'yearly')),
  recurring_end_date DATE,
  quotation_id UUID REFERENCES quotations(id),
  template_id UUID REFERENCES templates(id),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, number)
);

-- Payments table
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method VARCHAR(50) NOT NULL,
  reference VARCHAR(100),
  notes TEXT,
  receipt_url VARCHAR(500),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invoice line items
CREATE TABLE invoice_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  amount DECIMAL(15,2) NOT NULL
);

-- Row Level Security
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own invoices"
  ON invoices
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own payments"
  ON payments
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Trigger: Update invoice status on payment
CREATE OR REPLACE FUNCTION update_invoice_status()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE invoices
  SET 
    amount_paid = (SELECT SUM(amount) FROM payments WHERE invoice_id = NEW.invoice_id),
    paid_at = CASE 
      WHEN (SELECT SUM(amount) FROM payments WHERE invoice_id = NEW.invoice_id) >= total 
      THEN NOW() 
      ELSE paid_at 
    END
  WHERE id = NEW.invoice_id;
  
  -- Update status based on amount_paid
  UPDATE invoices
  SET status = CASE
    WHEN amount_paid >= total THEN 'paid'
    WHEN amount_paid > 0 THEN 'partial'
    ELSE status
  END
  WHERE id = NEW.invoice_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_payment_insert
  AFTER INSERT ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_invoice_status();
```

---

## 5. Database Schema (Supabase)

### 5.1 Complete Schema Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Database Schema                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │ profiles │    │ clients  │    │ templates│              │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘              │
│       │               │               │                     │
│       │1           1  │               │1                    │
│       │               │*              │                     │
│       ▼               ▼               ▼                     │
│  ┌─────────────────────────┐         │                     │
│  │     quotations          │         │                     │
│  └───────────┬─────────────┘         │                     │
│              │*                      │                     │
│              │                       │                     │
│              ▼1                      ▼*                    │
│  ┌──────────────────────────────────────┐                 │
│  │          invoices                    │                 │
│  └──────────────┬───────────────────────┘                 │
│                 │*                                        │
│                 │                                         │
│                 ▼1                                        │
│  ┌──────────────────────────────┐                        │
│  │         payments             │                        │
│  └──────────────────────────────┘                        │
│                                                           │
│  ┌──────────────────────────────┐                        │
│  │      quotation_items         │                        │
│  └──────────────────────────────┘                        │
│  ┌──────────────────────────────┐                        │
│  │       invoice_items          │                        │
│  └──────────────────────────────┘                        │
│                                                           │
│  ┌──────────────────────────────┐                        │
│  │        audit_logs            │                        │
│  └──────────────────────────────┘                        │
│                                                           │
│  ┌──────────────────────────────┐                        │
│  │        settings              │                        │
│  └──────────────────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Supporting Tables

```sql
-- User profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),
  logo_url VARCHAR(500),
  tax_number VARCHAR(100),
  currency VARCHAR(3) DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients/Customers
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  company VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),
  tax_number VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document templates
CREATE TABLE templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('quotation', 'invoice')),
  is_default BOOLEAN DEFAULT false,
  layout JSONB NOT NULL,  -- Template structure
  styles JSONB,           -- Custom styles
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit trail
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,  -- 'quotation', 'invoice', 'client'
  entity_id UUID NOT NULL,
  action VARCHAR(50) NOT NULL,       -- 'created', 'updated', 'deleted', 'sent', etc.
  changes JSONB,                     -- Before/after values
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User settings
CREATE TABLE settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL UNIQUE,
  quotation_prefix VARCHAR(10) DEFAULT 'QT',
  invoice_prefix VARCHAR(10) DEFAULT 'INV',
  quotation_next_number INTEGER DEFAULT 1,
  invoice_next_number INTEGER DEFAULT 1,
  default_tax_rate DECIMAL(5,2) DEFAULT 0,
  default_currency VARCHAR(3) DEFAULT 'USD',
  default_payment_terms INTEGER DEFAULT 30,  -- Days
  reminder_enabled BOOLEAN DEFAULT false,
  reminder_schedule JSONB,  -- When to send reminders
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Users can manage their own clients"
  ON clients FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own templates"
  ON templates FOR ALL
  USING (user_id = auth.uid() OR user_id IS NULL)
  WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Users can view their own audit logs"
  ON audit_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own settings"
  ON settings FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
```

### 5.3 Indexes for Performance

```sql
-- Quotations
CREATE INDEX idx_quotations_user_id ON quotations(user_id);
CREATE INDEX idx_quotations_status ON quotations(user_id, status);
CREATE INDEX idx_quotations_issue_date ON quotations(user_id, issue_date);
CREATE INDEX idx_quotations_client ON quotations(user_id, client_id);

-- Invoices
CREATE INDEX idx_invoices_user_id ON invoices(user_id);
CREATE INDEX idx_invoices_status ON invoices(user_id, status);
CREATE INDEX idx_invoices_due_date ON invoices(user_id, due_date);
CREATE INDEX idx_invoices_client ON invoices(user_id, client_id);

-- Payments
CREATE INDEX idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_date ON payments(user_id, payment_date);

-- Clients
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_clients_email ON clients(user_id, email);
CREATE INDEX idx_clients_name ON clients(user_id, name);

-- Audit logs
CREATE INDEX idx_audit_logs_user_entity ON audit_logs(user_id, entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(user_id, created_at DESC);
```

### 5.4 Real-time Subscriptions

```sql
-- Enable real-time on key tables
ALTER PUBLICATION supabase_realtime ADD TABLE quotations;
ALTER PUBLICATION supabase_realtime ADD TABLE invoices;
ALTER PUBLICATION supabase_realtime ADD TABLE payments;

-- Client-side subscription
const quotationsSubscription = supabase
  .channel('quotations-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'quotations',
      filter: `user_id=eq.${user.id}`
    },
    (payload) => {
      // Update UI in real-time
      handleQuotationChange(payload)
    }
  )
  .subscribe()
```

---

## 6. UI Component Architecture

### 6.1 Component Hierarchy

```
@workspace/ui/
└── src/
    └── components/
        ├── ui/                    # Base shadcn/ui components
        │   ├── button.tsx
        │   ├── dialog.tsx
        │   ├── form.tsx
        │   ├── input.tsx
        │   ├── table.tsx
        │   ├── select.tsx
        │   ├── calendar.tsx
        │   ├── badge.tsx
        │   ├── card.tsx
        │   ├── dropdown-menu.tsx
        │   ├── toast.tsx
        │   └── ...                # Other shadcn primitives
        │
        ├── layout/                # Layout components
        │   ├── app-sidebar.tsx    # Main navigation sidebar
        │   ├── app-header.tsx     # Top header bar
        │   ├── dashboard-layout.tsx
        │   └── auth-layout.tsx
        │
        ├── quotation/             # Quotation-specific
        │   ├── quotation-table.tsx
        │   ├── quotation-form.tsx
        │   ├── quotation-preview.tsx
        │   ├── line-items-table.tsx
        │   └── quotation-pdf.tsx
        │
        ├── invoice/               # Invoice-specific
        │   ├── invoice-table.tsx
        │   ├── invoice-form.tsx
        │   ├── invoice-preview.tsx
        │   ├── payment-form.tsx
        │   ├── payment-history.tsx
        │   └── invoice-pdf.tsx
        │
        ├── dashboard/             # Dashboard widgets
        │   ├── kpi-card.tsx
        │   ├── revenue-chart.tsx
        │   ├── status-chart.tsx
        │   └── activity-feed.tsx
        │
        ├── client/                # Client management
        │   ├── client-selector.tsx
        │   ├── client-form.tsx
        │   └── client-list.tsx
        │
        └── shared/                # Cross-module components
            ├── document-status.tsx
            ├── amount-display.tsx
            ├── date-range-picker.tsx
            ├── filter-panel.tsx
            ├── search-input.tsx
            └── empty-state.tsx
```

### 6.2 Key Component Specifications

#### 6.2.1 Data Table Component

```typescript
// Reusable table with sorting, filtering, pagination
interface DataTableProps<TData> {
  columns: ColumnDef<TData>[]
  data: TData[]
  isLoading?: boolean
  pagination?: {
    pageIndex: number
    pageSize: number
    totalRows: number
    onPageChange: (page: number) => void
  }
  sorting?: {
    column: string
    direction: 'asc' | 'desc'
    onSort: (column: string) => void
  }
  filters?: FilterConfig[]
  actions?: RowAction<TData>[]
  rowSelection?: boolean
  onRowClick?: (row: TData) => void
}

// Usage example
<DataTable
  columns={quotationColumns}
  data={quotations}
  isLoading={isLoading}
  pagination={pagination}
  sorting={sorting}
  filters={[
    { key: 'status', type: 'select', options: statusOptions },
    { key: 'date', type: 'dateRange' }
  ]}
  actions={[
    { label: 'Edit', icon: 'pencil', onClick: handleEdit },
    { label: 'Delete', icon: 'trash', onClick: handleDelete }
  ]}
/>
```

#### 6.2.2 Form Components

```typescript
// Form with Zod validation
const quotationFormSchema = z.object({
  client_id: z.string().uuid('Please select a client'),
  issue_date: z.date(),
  valid_until: z.date(),
  line_items: z.array(z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().positive('Quantity must be positive'),
    unit_price: z.number().positive('Price must be positive'),
  })).min(1, 'At least one item is required'),
  discount_type: z.enum(['percentage', 'fixed']).nullable(),
  discount_value: z.number().min(0).max(100).nullable(),
  tax_rate: z.number().min(0).max(100),
  notes: z.string().optional(),
  terms_and_conditions: z.string().optional(),
})

type QuotationFormValues = z.infer<typeof quotationFormSchema>

// Form component
<Form<QuotationFormValues>
  schema={quotationFormSchema}
  defaultValues={defaultValues}
  onSubmit={handleSubmit}
>
  <ClientSelector name="client_id" />
  <DateField name="issue_date" label="Issue Date" />
  <DateField name="valid_until" label="Valid Until" />
  <LineItemsTable name="line_items" />
  <DiscountInput name="discount" />
  <TaxSelector name="tax_rate" />
  <Textarea name="notes" label="Notes" />
  <RichTextEditor name="terms_and_conditions" label="Terms & Conditions" />
  <FormActions saveLabel="Save Quotation" sendLabel="Save & Send" />
</Form>
```

#### 6.2.3 Chart Components (Recharts)

```typescript
// Revenue chart
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={revenueData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip 
      formatter={(value: number) => formatCurrency(value)}
      contentStyle={{ backgroundColor: 'hsl(var(--card))' }}
    />
    <Bar 
      dataKey="revenue" 
      fill="hsl(var(--primary))"
      radius={[4, 4, 0, 0]}
    />
  </BarChart>
</ResponsiveContainer>
```

### 6.3 Layout Components

#### 6.3.1 App Shell Layout

```typescript
// app/(dashboard)/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppHeader />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

// AppSidebar component
interface AppSidebarProps {
  items?: NavItem[]
}

const defaultNavItems: NavItem[] = [
  { 
    title: 'Dashboard', 
    href: '/dashboard', 
    icon: LayoutDashboard 
  },
  { 
    title: 'Quotations', 
    href: '/quotations', 
    icon: FileText,
    badge: pendingQuotationsCount 
  },
  { 
    title: 'Invoices', 
    href: '/invoices', 
    icon: Receipt,
    badge: overdueInvoicesCount 
  },
  { 
    title: 'Clients', 
    href: '/clients', 
    icon: Users 
  },
  { 
    title: 'Settings', 
    href: '/settings', 
    icon: Settings 
  },
]
```

### 6.4 Responsive Design Strategy

```typescript
// Breakpoints (Tailwind default)
// sm: 640px   - Large phones
// md: 768px   - Tablets
// lg: 1024px  - Laptops
// xl: 1280px  - Desktops
// 2xl: 1536px - Large screens

// Sidebar behavior
// Mobile (< lg): Drawer/sidebar hidden, hamburger menu
// Tablet (md-lg): Collapsed sidebar (icons only)
// Desktop (> lg): Full expanded sidebar

// Table behavior
// Mobile: Card list view
// Tablet+: Full table view with horizontal scroll

// Form behavior
// Mobile: Single column stack
// Tablet: Two columns where appropriate
// Desktop: Multi-column with side preview panel
```

---

## 7. User Flows

### 7.1 Primary User Journeys

#### 7.1.1 First-Time User Onboarding

```
┌─────────────┐
│  Sign Up    │ ──── Create account
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Verify Email│ ──── Click verification link
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Company     │ ──── Enter company details
│   Setup     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Add First   │ ──── Create initial client
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Create First│ ──── Guided quotation creation
│ Quotation   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Dashboard   │ ──── Welcome to QMaker!
└─────────────┘
```

#### 7.1.2 Create & Send Quotation

```
┌─────────────┐
│   Dashboard │ ──── Click "New Quotation"
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌──────────────┐
│ Select or   │────▶│  Create New  │
│ Create Client│    │    Client    │
└──────┬──────┘    └──────────────┘
       │
       ▼
┌─────────────┐
│  Add Line   │ ──── Enter items, quantities, prices
│   Items     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Configure  │ ──── Taxes, discounts, validity
│   Details   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Preview   │ ──── Review before sending
└──────┬──────┘
       │
       ├─────────────┐
       │             │
       ▼             ▼
┌─────────────┐ ┌──────────────┐
│ Save Draft  │ │  Send via    │
└─────────────┘ │    Email     │
                └──────┬───────┘
                       │
                       ▼
                ┌──────────────┐
                │ Track Status │ ──── Viewed, Accepted, Rejected
                └──────────────┘
```

#### 7.1.3 Invoice Payment Tracking

```
┌─────────────┐
│   Invoice   │ ──── View invoice details
│   Detail    │
└──────┬──────┘
       │
       ├─────────────┐
       │             │
       ▼             ▼
┌─────────────┐ ┌──────────────┐
│ Record      │ │  Send        │
│  Payment    │ │  Reminder    │
└──────┬──────┘ └──────────────┘
       │
       ▼
┌─────────────┐
│  Enter      │ ──── Amount, date, method, reference
│  Details    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Generate   │ ──── Automatic receipt
│  Receipt    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Update    │ ──── Status changes to Paid/Partial
│   Status    │
└─────────────┘
```

#### 7.1.4 Quotation to Invoice Conversion

```
┌─────────────┐
│  Accepted   │ ──── View accepted quotation
│ Quotation   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Click      │ ──── "Convert to Invoice" button
│  Convert    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Review &   │ ──── Adjust dates, terms if needed
│  Modify     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Create     │ ──── New invoice with pre-filled data
│  Invoice    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Send to    │ ──── Email or download PDF
│   Client    │
└─────────────┘
```

### 7.2 Edge Cases & Error Handling

```typescript
// Form validation errors
- Required field missing
- Invalid email format
- Date in the past (for issue date)
- Valid until before issue date
- Due date before issue date
- Negative amounts
- Empty line items

// Business logic errors
- Duplicate document number
- Client not found
- Insufficient permissions
- Quotation expired
- Invoice already paid
- Payment amount exceeds balance

// Network errors
- Offline mode handling
- Request timeout
- Conflict on concurrent edits
- Supabase connection error

// User feedback patterns
- Toast notifications for success/error
- Inline validation on form fields
- Confirmation dialogs for destructive actions
- Loading states on async operations
- Optimistic updates with rollback
```

---

## 8. API Design

### 8.1 Supabase Client Setup

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Server client for SSR
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) { /* ... */ }
      }
    }
  )
}
```

### 8.2 Data Access Patterns

```typescript
// hooks/use-quotations.ts
export function useQuotations(filters?: QuotationFilters) {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  
  useEffect(() => {
    async function fetchQuotations() {
      const { data, error } = await supabase
        .from('quotations')
        .select(`
          *,
          client:clients(name, email)
        `)
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .order('created_at', { ascending: false })
        .range(0, 49)
      
      if (error) throw error
      setQuotations(data)
      setLoading(false)
    }
    
    fetchQuotations()
  }, [filters])
  
  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('quotations')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'quotations' },
        handleRealtimeChange
      )
      .subscribe()
    
    return () => { channel.unsubscribe() }
  }, [])
  
  return { quotations, loading }
}

// Server actions for mutations
// app/quotations/actions.ts
'use server'

export async function createQuotation(data: QuotationFormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) throw new Error('Unauthorized')
  
  // Generate quotation number
  const { data: settings } = await supabase
    .from('settings')
    .select('quotation_prefix, quotation_next_number')
    .eq('user_id', user.id)
    .single()
  
  const number = `${settings.quotation_prefix}-${new Date().getFullYear()}-${String(settings.quotation_next_number).padStart(4, '0')}`
  
  // Create quotation
  const { data: quotation, error } = await supabase
    .from('quotations')
    .insert({
      user_id: user.id,
      number,
      ...calculateTotals(data),
      created_at: new Date()
    })
    .select()
    .single()
  
  if (error) throw error
  
  // Increment next number
  await supabase
    .from('settings')
    .update({ quotation_next_number: settings.quotation_next_number + 1 })
    .eq('user_id', user.id)
  
  return quotation
}
```

### 8.3 PDF Generation

```typescript
// Option 1: Client-side with jsPDF
// lib/pdf/generate-quotation-pdf.ts
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export function generateQuotationPDF(quotation: Quotation, profile: Profile) {
  const doc = new jsPDF()
  
  // Header - Company info
  if (profile.logo_url) {
    doc.addImage(profile.logo_url, 'PNG', 10, 10, 40, 20)
  }
  doc.setFontSize(24)
  doc.text('QUOTATION', 150, 20)
  
  // Quotation details
  doc.setFontSize(10)
  doc.text(`Quote #: ${quotation.number}`, 150, 30)
  doc.text(`Date: ${formatDate(quotation.issue_date)}`, 150, 35)
  doc.text(`Valid Until: ${formatDate(quotation.valid_until)}`, 150, 40)
  
  // Client info
  doc.text('Bill To:', 14, 50)
  doc.setFontSize(12)
  doc.text(quotation.client_name, 14, 56)
  doc.setFontSize(10)
  if (quotation.client_address) {
    doc.text(quotation.client_address, 14, 62)
  }
  
  // Line items table
  doc.autoTable({
    startY: 80,
    head: [['Description', 'Quantity', 'Unit Price', 'Amount']],
    body: quotation.line_items.map(item => [
      item.description,
      item.quantity,
      formatCurrency(item.unit_price),
      formatCurrency(item.amount)
    ]),
    foot: [
      ['', '', 'Subtotal', formatCurrency(quotation.subtotal)],
      ['', '', 'Tax', formatCurrency(quotation.tax_amount)],
      ['', '', 'Total', formatCurrency(quotation.total)]
    ],
    theme: 'striped'
  })
  
  // Terms & conditions
  if (quotation.terms_and_conditions) {
    doc.text('Terms & Conditions:', 14, doc.lastAutoTable.finalY + 10)
    doc.setFontSize(8)
    doc.text(quotation.terms_and_conditions, 14, doc.lastAutoTable.finalY + 16)
  }
  
  return doc
}

// Option 2: Server-side with Edge Function (for complex layouts)
// supabase/functions/generate-pdf/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { quotationId } = await req.json()
  
  // Fetch quotation data
  // Generate PDF with puppeteer or pdf-lib
  // Return PDF blob
  
  return new Response(pdfBlob, {
    headers: { 'Content-Type': 'application/pdf' }
  })
})
```

---

## 9. Security Considerations

### 9.1 Authentication Security

```typescript
// Password requirements
const passwordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true
}

// Session management
const sessionConfig = {
  expiresIn: 60 * 60 * 24 * 7, // 7 days
  refreshEnabled: true,
  secureCookies: true,
  sameSite: 'lax'
}
```

### 9.2 Row Level Security (RLS)

```sql
-- Ensure data isolation between users
-- Every table with user data needs RLS

-- Example: Strict isolation
CREATE POLICY "Users can only access their own data"
  ON quotations
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Example: Public read for shared documents
CREATE POLICY "Anyone can view shared quotations with token"
  ON quotations
  FOR SELECT
  USING (
    share_token IS NOT NULL 
    AND valid_until > CURRENT_DATE
  );
```

### 9.3 Data Validation

```typescript
// Client-side validation (Zod schemas)
// Server-side validation (Supabase constraints)
// Database-level constraints (CHECK, NOT NULL, UNIQUE)

// Defense in depth:
// 1. Form validation (UX)
// 2. Server action validation (security)
// 3. Database constraints (data integrity)
```

### 9.4 Sensitive Data Handling

```typescript
// Never expose in client bundle
- Supabase service role key (server only)
- Email service credentials
- Payment gateway secrets
- Encryption keys

// Sanitize user input
- XSS prevention (React handles by default)
- SQL injection prevention (parameterized queries via Supabase)
- File upload validation (type, size limits)
```

### 9.5 Audit Trail

```sql
-- Track all critical operations
INSERT INTO audit_logs (user_id, entity_type, entity_id, action, changes)
VALUES (
  auth.uid(),
  'quotation',
  quotation_id,
  'updated',
  jsonb_build_object(
    'before', old_values,
    'after', new_values
  )
);
```

---

## 10. Implementation Roadmap

### Phase 1: Foundation & Setup (Week 1-2)

**Objective:** Establish project structure, authentication, and base UI

#### Week 1: Project Setup
- [ ] Initialize Supabase project
- [ ] Create database schema (migrations)
- [ ] Configure RLS policies
- [ ] Set up Supabase client in Next.js
- [ ] Configure environment variables
- [ ] Set up layout components (sidebar, header)
- [ ] Implement authentication flow
  - [ ] Login page
  - [ ] Signup page
  - [ ] Forgot password flow
  - [ ] Auth middleware/route protection
- [ ] Create user profile management

**Deliverables:**
- Working authentication system
- Base layout with navigation
- Database schema deployed

#### Week 2: Core UI Infrastructure
- [ ] Add required dependencies
- [ ] Create shared UI components
  - [ ] Data table component
  - [ ] Form components
  - [ ] Status badges
  - [ ] Amount displays
  - [ ] Date pickers
- [ ] Set up theming (light/dark mode)
- [ ] Create client management CRUD
  - [ ] Client list page
  - [ ] Client form (create/edit)
  - [ ] Client selector component
- [ ] Settings page (company info, defaults)

**Deliverables:**
- Reusable component library
- Client management feature
- Settings configuration

---

### Phase 2: Quotation Module (Week 3-4)

**Objective:** Complete quotation creation, viewing, and management

#### Week 3: Quotation Core
- [ ] Quotation list page with data table
- [ ] Filters and search functionality
- [ ] Quotation creation form
  - [ ] Client selection
  - [ ] Line items table (dynamic rows)
  - [ ] Auto-calculations (subtotal, tax, total)
  - [ ] Discount configuration
  - [ ] Date pickers (issue date, valid until)
- [ ] Form validation
- [ ] Save as draft functionality
- [ ] Auto-numbering system

**Deliverables:**
- Working quotation creation flow
- Quotation list with filtering

#### Week 4: Quotation Advanced Features
- [ ] Quotation detail view
- [ ] Edit quotation (draft status only)
- [ ] Duplicate quotation
- [ ] PDF generation (client-side)
- [ ] Preview mode (full-screen)
- [ ] Share functionality (public link)
- [ ] Email sending (Supabase Edge Function)
- [ ] Status tracking (sent, viewed, accepted)
- [ ] Delete quotation with confirmation

**Deliverables:**
- Complete quotation lifecycle
- PDF export and sharing
- Email integration

---

### Phase 3: Invoice Module (Week 5-6)

**Objective:** Full invoice management with payment tracking

#### Week 5: Invoice Core
- [ ] Invoice list page
- [ ] Invoice creation form (similar to quotation)
- [ ] Payment recording functionality
- [ ] Payment history table
- [ ] Status management (draft → sent → paid)
- [ ] PDF generation for invoices
- [ ] Convert quotation to invoice flow
- [ ] Automatic overdue detection

**Deliverables:**
- Working invoice creation
- Payment tracking system
- Quotation conversion

#### Week 6: Invoice Advanced Features
- [ ] Partial payment support
- [ ] Late fee calculation
- [ ] Payment reminder system
- [ ] Recurring invoice setup
- [ ] Credit note creation
- [ ] Invoice aging report
- [ ] Payment receipt generation
- [ ] Bulk actions (send reminders, mark sent)

**Deliverables:**
- Complete invoice lifecycle
- Automated features (reminders, recurring)
- Advanced reporting

---

### Phase 4: Dashboard & Analytics (Week 7)

**Objective:** Business intelligence and insights

- [ ] Dashboard home page
- [ ] KPI cards (revenue, pending, overdue)
- [ ] Revenue chart (monthly trend)
- [ ] Status distribution chart
- [ ] Recent activity feed
- [ ] Quick action shortcuts
- [ ] Upcoming deadlines widget
- [ ] Date range filtering
- [ ] Export dashboard data

**Deliverables:**
- Comprehensive dashboard
- Data visualization
- Quick navigation

---

### Phase 5: Polish & Testing (Week 8)

**Objective:** Refinement, testing, and deployment preparation

#### Week 8: Final Touches
- [ ] Responsive design testing
  - [ ] Mobile (iOS Safari, Android Chrome)
  - [ ] Tablet (iPad Safari)
  - [ ] Desktop (Chrome, Firefox, Safari, Edge)
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Performance optimization
  - [ ] Code splitting
  - [ ] Image optimization
  - [ ] Query optimization
  - [ ] Bundle size analysis
- [ ] Error handling improvements
- [ ] Loading states and skeletons
- [ ] Empty states
- [ ] User onboarding tour
- [ ] Documentation
  - [ ] User guide
  - [ ] Admin guide
  - [ ] API documentation
- [ ] E2E testing (Playwright)
- [ ] Production deployment setup

**Deliverables:**
- Production-ready application
- Documentation
- Test coverage

---

## 11. Potential Challenges & Mitigation

### 11.1 Technical Challenges

| Challenge | Impact | Mitigation Strategy |
|-----------|--------|---------------------|
| **Real-time sync conflicts** | Data inconsistency | Optimistic updates with conflict resolution, version numbers |
| **PDF generation performance** | Slow user experience | Client-side generation for simple PDFs, server-side for complex |
| **Large dataset performance** | Slow queries | Pagination, server-side filtering, database indexing |
| **Multi-currency calculations** | Rounding errors | Use decimal type, consistent rounding rules, store original currency |
| **Timezone handling** | Date mismatches | Store in UTC, display in user's timezone, use `date-fns-tz` |
| **Concurrent edits** | Data loss | Optimistic locking, last-write-wins with warnings |
| **File upload limits** | Storage issues | Supabase Storage limits, compression, CDN for large files |

### 11.2 Business Logic Challenges

| Challenge | Impact | Mitigation Strategy |
|-----------|--------|---------------------|
| **Tax complexity** | Compliance risk | Start simple, allow custom rates, consult tax professional |
| **Invoice numbering** | Legal requirements | Sequential, gapless numbering per jurisdiction, configurable |
| **Payment reconciliation** | Accounting errors | Clear audit trail, payment matching algorithms |
| **Expired quotations** | Stale data | Automated status updates, clear UI indicators |
| **Partial conversions** | Data integrity | Link quotation to invoice, track conversion history |

### 11.3 UX Challenges

| Challenge | Impact | Mitigation Strategy |
|-----------|--------|---------------------|
| **Complex forms** | User frustration | Multi-step wizards, autosave, clear validation messages |
| **Data entry errors** | Incorrect documents | Inline validation, confirmation dialogs, preview before send |
| **Information overload** | Confusion | Progressive disclosure, tooltips, help documentation |
| **Mobile usability** | Limited accessibility | Responsive tables (card view on mobile), touch-friendly targets |

### 11.4 Security Challenges

| Challenge | Impact | Mitigation Strategy |
|-----------|--------|---------------------|
| **Data isolation** | Privacy breach | Strict RLS policies, regular audits, least privilege |
| **Shared links** | Unauthorized access | Token-based access, expiry dates, password protection option |
| **Email sending** | Spam/abuse | Rate limiting, verified domains, unsubscribe links |
| **Credential exposure** | Account compromise | Environment variables, never commit keys, rotate regularly |

### 11.5 Scalability Considerations

```typescript
// Current architecture supports:
- Users: 1,000 - 10,000 (single Supabase project)
- Documents: 100,000+ (proper indexing)
- Concurrent users: 100-500 (connection pooling)

// When to scale:
- > 10,000 users: Consider Supabase Pro plan
- > 1M documents: Implement archiving strategy
- > 1000 concurrent: Connection pooling (PgBouncer)

// Future scaling options:
- Database: Read replicas, partitioning
- Storage: CDN integration, image optimization
- Caching: Redis for frequently accessed data
- PDF: Queue-based generation for bulk operations
```

---

## 12. Success Metrics

### 12.1 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Page load time | < 2s | Lighthouse, Web Vitals |
| Time to create quotation | < 2 min | User analytics |
| PDF generation time | < 3s | Performance monitoring |
| Database query time | < 100ms (p95) | Supabase analytics |
| Uptime | 99.9% | Monitoring service |

### 12.2 User Experience Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Task completion rate | > 95% | User testing |
| Error rate | < 2% | Error tracking |
| User satisfaction | > 4.5/5 | Surveys |
| Support tickets | < 5/week | Help desk |

---

## 13. Future Enhancements (Post-MVP)

### 13.1 Phase 2 Features

- **Multi-user/Team Support:** Role-based access (admin, editor, viewer)
- **Client Portal:** Clients can view their quotations/invoices online
- **Online Payments:** Stripe/PayPal integration
- **Digital Signatures:** E-sign quotation acceptance
- **Expense Tracking:** Link expenses to projects/invoices
- **Time Tracking:** Billable hours tracking
- **Project Management:** Basic project tracking
- **Inventory Management:** Product/service catalog
- **Advanced Reporting:** Custom report builder
- **API Access:** Public API for integrations
- **Webhooks:** Event notifications
- **Mobile App:** React Native mobile application
- **AI Features:** Smart suggestions, anomaly detection

### 13.2 Integration Opportunities

```
┌─────────────────────────────────────────────┐
│           Potential Integrations             │
├─────────────────────────────────────────────┤
│ • Accounting: QuickBooks, Xero, FreshBooks  │
│ • CRM: HubSpot, Salesforce, Pipedrive       │
│ • Payment: Stripe, PayPal, Razorpay         │
│ • Email: SendGrid, Resend, AWS SES          │
│ • Storage: AWS S3, Cloudflare R2            │
│ • Analytics: PostHog, Mixpanel, GA4         │
│ • Communication: Slack, Discord, Teams      │
│ • E-sign: DocuSign, HelloSign               │
└─────────────────────────────────────────────┘
```

---

## 14. Deployment Strategy

### 14.1 Environment Setup

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Development │───▶│   Staging   │───▶│ Production  │
│  (Local)    │    │  (Preview)  │    │   (Live)    │
└─────────────┘    └─────────────┘    └─────────────┘
     │                   │                   │
     │                   │                   │
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Local DB    │    │Staging DB   │    │  Prod DB    │
│ (Supabase)  │    │ (Supabase)  │    │ (Supabase)  │
└─────────────┘    └─────────────┘    └─────────────┘
```

### 14.2 Deployment Pipeline

```yaml
# Recommended CI/CD (GitHub Actions)
name: Deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run typecheck
      - run: bun run lint
      - run: bun run test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

### 14.3 Hosting Recommendations

| Component | Platform | Cost (Est.) |
|-----------|----------|-------------|
| Frontend | Vercel | Free - $20/mo |
| Backend/DB | Supabase | Free - $25/mo |
| Email | Resend | Free - $20/mo |
| PDF Generation | Supabase Edge Functions | Included |

---

## 15. Testing Strategy

### 15.1 Test Pyramid

```
        /\
       /  \
      / E2E \          ~10% (Playwright)
     /______\
    /        \
   / Integration\      ~20% (React Testing Library)
  /______________\
 /                \
/    Unit Tests    \  ~70% (Jest/Vitest)
/____________________\
```

### 15.2 Critical Test Scenarios

```typescript
// Authentication
- Login with valid credentials
- Login with invalid credentials
- Password reset flow
- Session persistence
- Protected route access

- Create quotation with valid data
- Form validation errors
- Auto-calculations correctness
- PDF generation
- Status transitions
- Public link access

- Record payment
- Partial payment handling
- Overdue detection
- Quotation to invoice conversion
- Recurring invoice generation

// Dashboard
- KPI calculations
- Chart data accuracy
- Real-time updates
```

---

## Conclusion

This architecture provides a robust, scalable foundation for building a professional quotation and invoice management system. By leveraging the Next.js + shadcn/ui frontend stack with Supabase backend, we achieve:

✅ **Rapid Development:** Pre-built components and TypeScript safety  
✅ **Real-time Collaboration:** Live updates via Supabase subscriptions  
✅ **Security:** Row Level Security and authentication baked in  
✅ **Scalability:** Monorepo structure supporting future growth  
✅ **User Experience:** Professional UI with dark mode and responsive design  
✅ **Cost Effective:** Generous free tiers for initial users  

The phased approach ensures incremental delivery of value while maintaining code quality and architectural integrity.

---

**Document Version:** 1.0  
**Last Updated:** 08-Apr-2026  
**Author:** QMaker Development Team  
**Status:** Ready for Implementation
