import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { RecurringInvoices } from '@/features/recurring-invoices'

const searchSchema = z.object({
  page: z.coerce.number().optional(),
  per_page: z.coerce.number().optional(),
  status: z.string().optional(),
  frequency: z.string().optional(),
  search: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/recurring-invoices/')({
  component: RecurringInvoices,
  validateSearch: searchSchema,
})
