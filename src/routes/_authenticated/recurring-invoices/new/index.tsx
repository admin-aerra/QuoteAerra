import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  RecurringInvoiceForm,
  type RecurringInvoiceFormValues,
} from '@/features/recurring-invoices/components/recurring-invoice-form'

function NewRecurringInvoice() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (_data: RecurringInvoiceFormValues) => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsSubmitting(false)
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <RecurringInvoiceForm
          mode='create'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/recurring-invoices/new/')(
  {
    component: NewRecurringInvoice,
  }
)
