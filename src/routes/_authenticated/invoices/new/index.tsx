import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { type InvoiceFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { InvoiceForm } from '@/features/invoices/components/invoice-form'

function NewInvoice() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (_data: InvoiceFormValues) => {
    setIsSubmitting(true)
    // TODO: Replace with actual Supabase mutation
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsSubmitting(false)
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <InvoiceForm
          mode='create'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/invoices/new/')({
  component: NewInvoice,
})
