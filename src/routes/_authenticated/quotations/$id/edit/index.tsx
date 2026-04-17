import { createFileRoute, notFound } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProposalBuilderLayout } from '@/features/quotations/components/builder/proposal-builder-layout'
import { useQuotation } from '@/features/quotations/hooks/use-quotations'

function EditQuotation() {
  const { id } = Route.useParams()
  const { data: quotation, isLoading } = useQuotation(id)

  if (isLoading) {
    return (
      <div className='flex flex-1 flex-col overflow-hidden'>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6 overflow-hidden'>
          <div className='flex items-center justify-center p-12'>
            <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
          </div>
        </Main>
      </div>
    )
  }

  if (!quotation) {
    throw notFound()
  }

  return (
    <div className='flex h-screen flex-col overflow-hidden bg-background'>
      <Main className='flex-1 overflow-hidden p-0' fixed fluid>
        <ProposalBuilderLayout quotation={quotation} />
      </Main>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/edit/')({
  component: EditQuotation,
})
