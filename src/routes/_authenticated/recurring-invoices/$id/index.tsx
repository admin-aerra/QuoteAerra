import { useMemo } from 'react'
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { RecurringInvoiceDetail } from '@/features/recurring-invoices/components/recurring-invoice-detail'
import { recurringInvoices } from '@/features/recurring-invoices/data/mock-data'

function RecurringInvoiceDetailPage() {
  const navigate = useNavigate()
  const { id } = Route.useParams()

  const recurringInvoice = useMemo(
    () => recurringInvoices.find((r) => r.id === id) ?? null,
    [id]
  )

  if (!recurringInvoice) throw notFound()

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <RecurringInvoiceDetail
          recurringInvoice={recurringInvoice}
          onBack={() => navigate({ to: '/recurring-invoices' })}
          onEdit={() =>
            navigate({ to: `/recurring-invoices/${recurringInvoice.id}/edit` })
          }
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/recurring-invoices/$id/')(
  {
    component: RecurringInvoiceDetailPage,
  }
)
