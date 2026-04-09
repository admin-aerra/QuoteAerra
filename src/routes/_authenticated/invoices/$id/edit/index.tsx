import { useState, useMemo } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { type InvoiceFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { InvoiceForm } from '@/features/invoices/components/invoice-form'
import { invoices } from '@/features/invoices/data/mock-data'

function EditInvoice() {
  const { id } = Route.useParams()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const invoice = useMemo(() => invoices.find((q) => q.id === id) ?? null, [id])

  if (!invoice) {
    throw notFound()
  }

  const handleSubmit = async (_data: InvoiceFormValues) => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsSubmitting(false)
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <InvoiceForm
          initialData={invoice}
          mode='edit'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/invoices/$id/edit/')({
  component: EditInvoice,
})
