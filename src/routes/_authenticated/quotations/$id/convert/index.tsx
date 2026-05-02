import { createFileRoute } from '@tanstack/react-router'
import { ConvertQuotationView } from '@/features/quotations/components/convert-quotation-view'

export const Route = createFileRoute('/_authenticated/quotations/$id/convert/')(
  {
    component: ConvertQuotationComponent,
  }
)

function ConvertQuotationComponent() {
  const { id } = Route.useParams()
  return <ConvertQuotationView id={id} />
}
