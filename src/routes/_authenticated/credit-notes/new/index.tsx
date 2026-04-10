import { createFileRoute } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { CreditNoteForm } from '@/features/credit-notes/components/credit-note-form'

export const Route = createFileRoute('/_authenticated/credit-notes/new/')({
  component: () => (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <CreditNoteForm mode='create' />
      </Main>
    </>
  ),
})
