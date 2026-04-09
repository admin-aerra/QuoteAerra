import { useState, useMemo } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  RecurringInvoiceForm,
  type RecurringInvoiceFormValues,
} from '@/features/recurring-invoices/components/recurring-invoice-form'
import { recurringInvoices } from '@/features/recurring-invoices/data/mock-data'

function EditRecurringInvoice() {
  const { id } = Route.useParams()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const recurringInvoice = useMemo(
    () => recurringInvoices.find((r) => r.id === id) ?? null,
    [id]
  )

  if (!recurringInvoice) throw notFound()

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
          initialData={recurringInvoice}
          mode='edit'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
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
