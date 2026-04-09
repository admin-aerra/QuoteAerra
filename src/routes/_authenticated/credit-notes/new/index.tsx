import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  CreditNoteForm,
  type CreditNoteFormValues,
} from '@/features/credit-notes/components/credit-note-form'

function NewCreditNote() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (_data: CreditNoteFormValues) => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsSubmitting(false)
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <CreditNoteForm
          mode='create'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/credit-notes/new/')({
  component: NewCreditNote,
})
