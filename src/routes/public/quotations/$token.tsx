import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { PublicQuotationView } from '@/features/quotations/components/public-quotation-view'

const paramsSchema = z.object({
  token: z.string().min(1),
})

export const Route = createFileRoute('/public/quotations/$token')({
  component: PublicQuotationPage,
  params: {
    parse: (params) => paramsSchema.parse(params),
  },
})

function PublicQuotationPage() {
  const { token } = Route.useParams()
  return <PublicQuotationView token={token} />
}
