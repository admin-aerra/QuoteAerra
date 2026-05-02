import { createFileRoute } from '@tanstack/react-router'
import { EditInvoiceView } from '@/features/invoices/components/edit-invoice-view'

export const Route = createFileRoute('/_authenticated/invoices/$id/edit/')({
  component: EditInvoiceComponent,
})

function EditInvoiceComponent() {
  const { id } = Route.useParams()
  return <EditInvoiceView id={id} />
}
