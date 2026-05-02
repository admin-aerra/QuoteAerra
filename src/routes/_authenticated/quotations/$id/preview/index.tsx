import { createFileRoute } from '@tanstack/react-router'
import { QuotationPreviewView } from '@/features/quotations/components/quotation-preview-view'

export const Route = createFileRoute('/_authenticated/quotations/$id/preview/')(
  {
    component: QuotationPreviewComponent,
  }
)

function QuotationPreviewComponent() {
  const { id } = Route.useParams()
  return <QuotationPreviewView id={id} />
}
