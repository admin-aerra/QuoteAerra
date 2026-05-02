import { createFileRoute } from '@tanstack/react-router'
import { InvoicePreviewView } from '@/features/invoices/components/invoice-preview-view'

export const Route = createFileRoute('/_authenticated/invoices/$id/preview/')({
  component: InvoicePreviewComponent,
})

function InvoicePreviewComponent() {
  const { id } = Route.useParams()
  return <InvoicePreviewView id={id} />
}
