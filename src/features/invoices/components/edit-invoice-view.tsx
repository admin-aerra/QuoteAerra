import { notFound, useNavigate } from '@tanstack/react-router'
import { type Invoice } from '@/lib/types'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  InvoiceForm,
  type InvoiceSubmitPayload,
} from '@/features/invoices/components/invoice-form'
import {
  useInvoice,
  useUpdateInvoice,
  type InvoiceUpdate,
} from '@/features/invoices/hooks/use-invoices'

interface EditInvoiceViewProps {
  id: string
}

export function EditInvoiceView({ id }: EditInvoiceViewProps) {
  const navigate = useNavigate()
  const { data: invoice, isLoading } = useInvoice(id)
  const updateInvoice = useUpdateInvoice(id)

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-96 w-full' />
        </Main>
      </>
    )
  }

  if (!invoice) {
    throw notFound()
  }

  const handleSubmit = async (data: InvoiceSubmitPayload) => {
    await updateInvoice.mutateAsync(data as unknown as InvoiceUpdate)
    navigate({ to: '/invoices' })
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <InvoiceForm
          initialData={invoice as unknown as Invoice}
          mode='edit'
          onSubmit={handleSubmit}
          isSubmitting={updateInvoice.isPending}
        />
      </Main>
    </>
  )
}
