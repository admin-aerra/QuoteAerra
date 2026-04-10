import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import type { CreditNote } from '@/lib/types'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { CreditNoteDetail } from '@/features/credit-notes/components/credit-note-detail'
import { useCreditNote } from '@/features/credit-notes/hooks/use-credit-notes'

function CreditNoteDetailPage() {
  const navigate = useNavigate()
  const { id } = Route.useParams()

  const { data: creditNote, isLoading } = useCreditNote(id)

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-10 w-64' />
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
          </div>
          <Skeleton className='h-48' />
        </Main>
      </>
    )
  }

  if (!creditNote) throw notFound()

  const cn = creditNote as CreditNote

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <CreditNoteDetail
          creditNote={cn}
          onBack={() => navigate({ to: '/credit-notes' })}
          onEdit={() => navigate({ to: `/credit-notes/${cn.id}/edit` })}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/credit-notes/$id/')({
  component: CreditNoteDetailPage,
})
