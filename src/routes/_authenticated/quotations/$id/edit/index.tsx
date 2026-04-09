import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { type QuotationFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { QuotationForm } from '@/features/quotations/components/quotation-form'
import {
  useQuotation,
  useUpdateQuotation,
} from '@/features/quotations/hooks/use-quotations'

function EditQuotation() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { data: quotation, isLoading } = useQuotation(id)
  const updateQuotation = useUpdateQuotation(id)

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

  const handleSubmit = (data: QuotationFormValues) => {
    updateQuotation.mutate(data, {
      onSuccess: () => {
        navigate({ to: '/quotations/$id', params: { id } })
      },
    })
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <QuotationForm
          initialData={quotation}
          mode='edit'
          onSubmit={handleSubmit}
          isSubmitting={updateQuotation.isPending}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/edit/')({
  component: EditQuotation,
})
