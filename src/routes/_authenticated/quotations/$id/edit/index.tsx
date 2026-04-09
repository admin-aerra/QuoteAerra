import { useState, useMemo } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { type QuotationFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { QuotationForm } from '@/features/quotations/components/quotation-form'
import { quotations } from '@/features/quotations/data/mock-data'

function EditQuotation() {
  const { id } = Route.useParams()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const quotation = useMemo(
    () => quotations.find((q) => q.id === id) ?? null,
    [id]
  )

  if (!quotation) {
    throw notFound()
  }

  const handleSubmit = async (_data: QuotationFormValues) => {
    setIsSubmitting(true)
    // TODO: Replace with actual Supabase mutation
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsSubmitting(false)
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <QuotationForm
          initialData={quotation}
          mode='edit'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/edit/')({
  component: EditQuotation,
})
