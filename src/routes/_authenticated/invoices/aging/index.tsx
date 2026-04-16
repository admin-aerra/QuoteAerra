import { createFileRoute } from '@tanstack/react-router'
import { AgingReport } from '@/features/invoices'

export const Route = createFileRoute('/_authenticated/invoices/aging/')({
  component: AgingReport,
})
