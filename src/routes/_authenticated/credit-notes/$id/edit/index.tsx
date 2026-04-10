import { createFileRoute, notFound } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import type { CreditNote } from '@/lib/types'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { CreditNoteForm } from '@/features/credit-notes/components/credit-note-form'
import { useCreditNote } from '@/features/credit-notes/hooks/use-credit-notes'

function EditCreditNote() {
  const { id } = Route.useParams()
  const { data: creditNote, isLoading } = useCreditNote(id)

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <div className='flex items-center justify-center p-12'>
            <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
          </div>
        </Main>
      </>
    )
  }

  if (!creditNote) throw notFound()

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <CreditNoteForm
          initialData={creditNote as unknown as CreditNote}
          mode='edit'
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/credit-notes/$id/edit/')({
  component: EditCreditNote,
})
