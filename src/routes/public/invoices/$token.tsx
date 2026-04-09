import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { PublicInvoiceView } from '@/features/invoices/components/public-invoice-view'

const paramsSchema = z.object({
  token: z.string().min(1),
})

export const Route = createFileRoute('/public/invoices/$token')({
  component: PublicInvoicePage,
  params: {
    parse: (params) => paramsSchema.parse(params),
  },
})

function PublicInvoicePage() {
  const { token } = Route.useParams()
  return <PublicInvoiceView token={token} />
}
