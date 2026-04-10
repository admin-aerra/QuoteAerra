import { createFileRoute, notFound } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { QuotationForm } from '@/features/quotations/components/quotation-form'
import { useQuotation } from '@/features/quotations/hooks/use-quotations'

function EditQuotation() {
  const { id } = Route.useParams()
  const { data: quotation, isLoading } = useQuotation(id)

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

  if (!quotation) {
    throw notFound()
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <QuotationForm initialData={quotation} mode='edit' />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/edit/')({
  component: EditQuotation,
})
