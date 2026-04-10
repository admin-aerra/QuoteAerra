import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import type { RecurringInvoice } from '@/lib/types'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { RecurringInvoiceDetail } from '@/features/recurring-invoices/components/recurring-invoice-detail'
import {
  useRecurringInvoice,
  useToggleRecurringInvoiceStatus,
} from '@/features/recurring-invoices/hooks/use-recurring-invoices'

function RecurringInvoiceDetailPage() {
  const navigate = useNavigate()
  const { id } = Route.useParams()

  const { data: recurringInvoice, isLoading } = useRecurringInvoice(id)
  const toggleStatusMutation = useToggleRecurringInvoiceStatus()

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-10 w-64' />
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
          </div>
          <Skeleton className='h-64' />
        </Main>
      </>
    )
  }

  if (!recurringInvoice) throw notFound()

  const handleToggleStatus = () => {
    toggleStatusMutation.mutate({
      id: recurringInvoice.id,
      currentStatus: recurringInvoice.status,
    })
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <RecurringInvoiceDetail
          recurringInvoice={recurringInvoice as unknown as RecurringInvoice}
          onBack={() => navigate({ to: '/recurring-invoices' })}
          onEdit={() =>
            navigate({ to: `/recurring-invoices/${recurringInvoice.id}/edit` })
          }
          onToggleStatus={handleToggleStatus}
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
