// ========================================
// Aerra Shared TypeScript Types
// ========================================

// --- Auth ---
export interface AuthUser {
  id: string
  email: string
  name: string
  avatar?: string
}

// --- Client ---
export interface Client {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address?: string
  tax_number?: string
  notes?: string
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

// --- Quotation ---
export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'converted'

export interface QuotationItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  tax_rate: number
  amount: number
  is_optional: boolean
  category: string
  billing_type: 'one-time' | 'milestone' | 'monthly' | 'quarterly' | 'annual'
}

export interface Quotation {
  id: string
  number: string
  client_id: string
  client_name: string
  client_email: string
  client_address?: string
  issue_date: string
  valid_until: string
  subtotal: number
  discount_type: 'fixed' | 'percentage' | null
  discount_value: number
  tax_rate: number
  tax_amount: number
  total: number
  currency: string
  country_code: string
  status: QuotationStatus
  line_items: QuotationItem[]
  sections?: unknown[]
  notes?: string
  terms_and_conditions?: string
  share_token?: string
  sent_at?: string
  viewed_at?: string
  accepted_at?: string
  rejected_at?: string
  version: number
  created_at: string
  updated_at: string
}

// --- Invoice ---
export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'paid'
  | 'partial'
  | 'overdue'
  | 'cancelled'
  | 'refunded'

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  tax_rate: number
  amount: number
  billing_type: 'one-time' | 'milestone' | 'monthly' | 'quarterly' | 'annual'
  category: string
}

export interface Invoice {
  id: string
  number: string
  client_id: string
  client_name: string
  client_email: string
  client_address?: string
  issue_date: string
  due_date: string
  subtotal: number
  discount_type: 'fixed' | 'percentage' | null
  discount_value: number
  tax_rate: number
  tax_amount: number
  total: number
  amount_paid: number
  amount_due: number
  currency: string
  status: InvoiceStatus
  line_items: InvoiceItem[]
  notes?: string
  terms_and_conditions?: string
  share_token?: string
  sent_at?: string
  paid_at?: string
  created_at: string
  updated_at: string
}

// --- Payment ---
export type PaymentMethod =
  | 'bank_transfer'
  | 'credit_card'
  | 'paypal'
  | 'stripe'
  | 'cash'
  | 'check'

export interface Payment {
  id: string
  invoice_id: string
  amount: number
  payment_date: string
  method: string
  notes?: string
  created_at: string
}

// --- Recurring Invoice ---
export type RecurringFrequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export interface RecurringInvoice {
  id: string
  number: string
  client_id: string
  client_name: string
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  currency: string
  frequency: RecurringFrequency
  start_date: string
  end_date?: string
  next_due_date: string
  status: 'active' | 'paused' | 'completed'
  line_items: InvoiceItem[]
  notes?: string
  created_at: string
  updated_at: string
}

// --- Credit Note ---
export interface CreditNote {
  id: string
  number: string
  invoice_id: string
  invoice_number: string
  client_name: string
  amount: number
  currency?: string
  reason: string
  notes?: string
  status: 'draft' | 'issued' | 'applied' | 'cancelled'
  created_at: string
  updated_at: string
}

// --- Template ---
export interface Template {
  id: string
  name: string
  type: 'quotation' | 'invoice'
  description?: string
  is_default: boolean
  is_system: boolean
  preview_url?: string
  created_at: string
}

// --- Settings ---
export interface UserSettings {
  quotation_prefix: string
  invoice_prefix: string
  quotation_start_number: number
  invoice_start_number: number
  default_validity_days: number
  default_due_days: number
  default_currency: string
  default_tax_rate: number
  default_quotation_terms?: string
  default_invoice_terms?: string
}

// --- Audit Log ---
export interface AuditLog {
  id: string
  entity_type: 'quotation' | 'invoice' | 'client' | 'payment' | 'credit_note'
  entity_id: string
  entity_number?: string
  action:
    | 'created'
    | 'updated'
    | 'deleted'
    | 'sent'
    | 'viewed'
    | 'accepted'
    | 'rejected'
    | 'paid'
    | 'shared'
    | 'downloaded'
  user_id?: string
  user_name: string
  user_email?: string
  details?: string
  ip_address?: string
  created_at: string
}

// --- Dashboard ---
export interface DashboardMetrics {
  total_revenue: number
  total_revenue_previous: number
  pending_quotations: number
  pending_quotations_value: number
  overdue_invoices: number
  overdue_invoices_value: number
  total_clients: number
  revenue_by_month: Array<{ month: string; revenue: number }>
  status_distribution: Array<{ status: string; count: number }>
  recent_documents: Array<{
    id: string
    type: 'quotation' | 'invoice'
    number: string
    client: string
    amount: number
    status: string
    created_at: string
  }>
  top_clients: Array<{
    id: string
    name: string
    total_revenue: number
    invoice_count: number
  }>
}
