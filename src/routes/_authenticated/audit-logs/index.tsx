import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { AuditLogs } from '@/features/audit-logs'

const searchSchema = z.object({
  page: z.coerce.number().optional(),
  per_page: z.coerce.number().optional(),
  entity_type: z.string().optional(),
  action: z.string().optional(),
  search: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/audit-logs/')({
  component: AuditLogs,
  validateSearch: searchSchema,
})
