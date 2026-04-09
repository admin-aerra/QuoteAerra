import { useState, useMemo } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  CreditNoteForm,
  type CreditNoteFormValues,
} from '@/features/credit-notes/components/credit-note-form'
import { creditNotes } from '@/features/credit-notes/data/mock-data'

function EditCreditNote() {
  const { id } = Route.useParams()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const creditNote = useMemo(
    () => creditNotes.find((c) => c.id === id) ?? null,
    [id]
  )

  if (!creditNote) throw notFound()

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
          initialData={creditNote}
          mode='edit'
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/credit-notes/$id/edit/')({
  component: EditCreditNote,
})
