import { createFileRoute, notFound } from '@tanstack/react-router'
import { Main } from '@/components/layout/main'
import { ProposalBuilderLayout } from '@/features/quotations/components/builder/proposal-builder-layout'
import { useQuotation } from '@/features/quotations/hooks/use-quotations'

function EditQuotation() {
  const { id } = Route.useParams()
  const { data: quotation, isLoading } = useQuotation(id)

  if (!quotation && !isLoading) {
    throw notFound()
  }

  return (
    <div className='flex h-screen flex-col overflow-hidden bg-background'>
      <Main className='flex-1 overflow-hidden p-0' fixed fluid>
        <ProposalBuilderLayout isLoading={isLoading} quotation={quotation} />
      </Main>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/edit/')({
  component: EditQuotation,
})
