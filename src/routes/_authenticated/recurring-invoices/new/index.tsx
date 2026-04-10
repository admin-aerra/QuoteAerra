import { createFileRoute } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { RecurringInvoiceForm } from '@/features/recurring-invoices/components/recurring-invoice-form'

export const Route = createFileRoute('/_authenticated/recurring-invoices/new/')(
  {
    component: () => (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <RecurringInvoiceForm mode='create' />
        </Main>
      </>
    ),
  }
)
