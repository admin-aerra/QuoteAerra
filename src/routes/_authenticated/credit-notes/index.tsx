import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { CreditNotes } from '@/features/credit-notes'

const searchSchema = z.object({
  page: z.coerce.number().optional(),
  per_page: z.coerce.number().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/credit-notes/')({
  component: CreditNotes,
  validateSearch: searchSchema,
})
