// ========================================
// Aerra Shared Validation Schemas (Zod)
// ========================================
import { z } from 'zod'

// --- Client ---
export const clientSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  company: z.string().min(1, 'Company is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z
    .string()
    .min(5, 'Phone must be at least 5 characters')
    .optional()
    .or(z.literal('')),
  address: z.string().optional(),
  tax_number: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
})

export type ClientFormValues = z.infer<typeof clientSchema>

// --- Quotation Item ---
export const quotationItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(0, 'Quantity must be positive'),
  unit_price: z.coerce.number().min(0, 'Unit price must be positive'),
  tax_rate: z.coerce.number().min(0).max(100).default(0),
  amount: z.coerce.number().default(0),
  is_optional: z.boolean().default(false),
  category: z.string().default('General'),
  billing_type: z
    .enum(['one-time', 'milestone', 'monthly', 'quarterly', 'annual'])
    .default('one-time'),
})

export type QuotationItemFormValues = z.infer<typeof quotationItemSchema>

// --- Proposal Sections ---
export const proposalSectionBaseSchema = z.object({
  id: z.string(),
  type: z.enum(['cover', 'narrative', 'pricing', 'about', 'scope']),
  title: z.string().min(1, 'Title is required'),
  is_active: z.boolean().default(true),
})

export const coverSectionSchema = proposalSectionBaseSchema.extend({
  type: z.literal('cover'),
  content: z.object({
    project_title: z.string().min(1, 'Project title is required'),
    project_subtitle: z.string().optional(),
    client_logo_url: z.string().optional(),
  }),
})

export const narrativeSectionSchema = proposalSectionBaseSchema.extend({
  type: z.literal('narrative'),
  content: z.object({
    body: z.string().default(''), // Rich text content (Tiptap)
  }),
})

export const billingMilestoneSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1, 'Milestone label is required').max(100),
  percentage: z.coerce.number().min(0).max(100),
  amountOverride: z.coerce.number().min(0).nullable().default(null),
})

export const billingConfigSchema = z.object({
  enabled: z.boolean().default(true),
  type: z
    .enum(['one-time', 'milestone', 'monthly', 'quarterly', 'annual'])
    .default('one-time'),
  milestones: z.array(billingMilestoneSchema).default([]),
  note: z.string().max(500).default(''),
})

export type BillingConfigValues = z.infer<typeof billingConfigSchema>

export const pricingSectionSchema = proposalSectionBaseSchema.extend({
  type: z.literal('pricing'),
  content: z.object({
    items: z.array(quotationItemSchema),
    show_tax: z.boolean().default(true),
    show_discount: z.boolean().default(true),
    show_optional: z.boolean().default(false),
    // Defaulted so legacy pricing sections (saved before billing existed) validate
    billing: billingConfigSchema.default({
      enabled: true,
      type: 'one-time',
      milestones: [],
      note: '',
    }),
  }),
})

export const aboutSectionSchema = proposalSectionBaseSchema.extend({
  type: z.literal('about'),
  content: z.object({
    body: z.string().default(''),
  }),
})

export const scopeSectionSchema = proposalSectionBaseSchema.extend({
  type: z.literal('scope'),
  content: z.object({
    body: z.string().default(''),
  }),
})

export const proposalSectionSchema = z.discriminatedUnion('type', [
  coverSectionSchema,
  narrativeSectionSchema,
  pricingSectionSchema,
  aboutSectionSchema,
  scopeSectionSchema,
])

export type ProposalSection = z.infer<typeof proposalSectionSchema>

// --- Quotation Form ---
export const quotationFormSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  client_name: z.string().min(1, 'Client name is required'),
  client_email: z.string().email('Invalid email').optional().or(z.literal('')),
  client_address: z.string().optional(),
  issue_date: z.string().min(1, 'Issue date is required'),
  valid_until: z.string().min(1, 'Valid until date is required'),
  discount_type: z.enum(['percentage', 'fixed']).nullable().default(null),
  discount_value: z.coerce.number().min(0).default(0),
  tax_rate: z.coerce.number().min(0).max(100).default(0),
  notes: z.string().optional(),
  terms_and_conditions: z.string().optional(),
  line_items: z
    .array(quotationItemSchema)
    .min(1, 'At least one line item is required'),
  sections: z.array(proposalSectionSchema).default([]),
  status: z
    .enum([
      'draft',
      'sent',
      'viewed',
      'accepted',
      'rejected',
      'expired',
      'converted',
    ])
    .default('draft'),
  currency: z.string().min(3).default('USD'),
  country_code: z.string().min(2).default('US'),
})

export type QuotationFormValues = z.infer<typeof quotationFormSchema>

// --- Invoice Form ---
export const invoiceFormSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  client_name: z.string().min(1, 'Client name is required'),
  client_email: z.string().email('Invalid email').optional().or(z.literal('')),
  client_address: z.string().optional(),
  issue_date: z.string().min(1, 'Issue date is required'),
  due_date: z.string().min(1, 'Due date is required'),
  discount_type: z.enum(['percentage', 'fixed']).nullable().default(null),
  discount_value: z.coerce.number().min(0).default(0),
  tax_rate: z.coerce.number().min(0).max(100).default(0),
  notes: z.string().optional(),
  terms_and_conditions: z.string().optional(),
  line_items: z
    .array(quotationItemSchema)
    .min(1, 'At least one line item is required'),
  status: z
    .enum([
      'draft',
      'sent',
      'paid',
      'partial',
      'overdue',
      'cancelled',
      'refunded',
    ])
    .default('draft'),
  currency: z.string().min(3).default('USD'),
})

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>

// --- Invoice Item ---
export const invoiceItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(0, 'Quantity must be positive'),
  unit_price: z.coerce.number().min(0, 'Unit price must be positive'),
  tax_rate: z.coerce.number().min(0).max(100).default(0),
  amount: z.coerce.number().default(0),
  billing_type: z
    .enum(['one-time', 'milestone', 'monthly', 'quarterly', 'annual'])
    .default('one-time'),
  category: z.string().default('General'),
})

export type InvoiceItemFormValues = z.infer<typeof invoiceItemSchema>

// --- Payment ---
export const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0'),
  payment_date: z.string().min(1, 'Payment date is required'),
  method: z.enum([
    'bank_transfer',
    'credit_card',
    'paypal',
    'stripe',
    'cash',
    'check',
  ]),
  notes: z.string().optional(),
})

export type PaymentFormValues = z.infer<typeof paymentSchema>

// --- Settings ---
export const settingsSchema = z.object({
  quotation_prefix: z.string().min(1, 'Prefix is required').default('QT'),
  invoice_prefix: z.string().min(1, 'Prefix is required').default('INV'),
  quotation_start_number: z.coerce.number().min(1).default(1),
  invoice_start_number: z.coerce.number().min(1).default(1),
  default_validity_days: z.coerce.number().min(1).default(30),
  default_due_days: z.coerce.number().min(1).default(30),
  default_currency: z.string().min(3).default('USD'),
  default_tax_rate: z.coerce.number().min(0).max(100).default(0),
  default_quotation_terms: z.string().optional(),
  default_invoice_terms: z.string().optional(),
  company_name: z.string().optional(),
})

export type SettingsFormValues = z.infer<typeof settingsSchema>
