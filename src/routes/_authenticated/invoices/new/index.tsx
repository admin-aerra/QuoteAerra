import { createFileRoute } from '@tanstack/react-router'
import { NewInvoiceView } from '@/features/invoices/components/new-invoice-view'

export const Route = createFileRoute('/_authenticated/invoices/new/')({
  component: NewInvoiceView,
})
