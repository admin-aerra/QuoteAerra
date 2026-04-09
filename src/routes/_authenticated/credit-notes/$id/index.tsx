import { useMemo } from 'react'
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { CreditNoteDetail } from '@/features/credit-notes/components/credit-note-detail'
import { creditNotes } from '@/features/credit-notes/data/mock-data'

function CreditNoteDetailPage() {
  const navigate = useNavigate()
  const { id } = Route.useParams()

  const creditNote = useMemo(
    () => creditNotes.find((c) => c.id === id) ?? null,
    [id]
  )

  if (!creditNote) throw notFound()

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <CreditNoteDetail
          creditNote={creditNote}
          onBack={() => navigate({ to: '/credit-notes' })}
          onEdit={() => navigate({ to: `/credit-notes/${creditNote.id}/edit` })}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/credit-notes/$id/')({
  component: CreditNoteDetailPage,
})
