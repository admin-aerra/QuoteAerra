import { createFileRoute } from '@tanstack/react-router'
import { RecordPaymentView } from '@/features/invoices/components/record-payment-view'

export const Route = createFileRoute('/_authenticated/invoices/$id/payment/')({
  component: RecordPaymentComponent,
})

function RecordPaymentComponent() {
  const { id } = Route.useParams()
  return <RecordPaymentView id={id} />
}
