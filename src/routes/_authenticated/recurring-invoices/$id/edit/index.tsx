import { createFileRoute, notFound } from '@tanstack/react-router'
import type { RecurringInvoice } from '@/lib/types'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { RecurringInvoiceForm } from '@/features/recurring-invoices/components/recurring-invoice-form'
import { useRecurringInvoice } from '@/features/recurring-invoices/hooks/use-recurring-invoices'

function EditRecurringInvoice() {
  const { id } = Route.useParams()
  const { data: invoice, isLoading } = useRecurringInvoice(id)

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-10 w-64' />
          <Skeleton className='h-96' />
        </Main>
      </>
    )
  }

  if (!invoice) throw notFound()

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <RecurringInvoiceForm
          initialData={invoice as unknown as RecurringInvoice}
          mode='edit'
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute(
  '/_authenticated/recurring-invoices/$id/edit/'
)({
  component: EditRecurringInvoice,
})
