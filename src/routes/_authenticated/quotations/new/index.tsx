import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { type QuotationFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { QuotationForm } from '@/features/quotations/components/quotation-form'

function NewQuotation() {
  const [isSubmitting, setIsSubmitting] = useState(false)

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
          mode='create'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/new/')({
  component: NewQuotation,
})
