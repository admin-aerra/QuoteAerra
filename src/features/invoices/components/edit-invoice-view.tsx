import { notFound, useNavigate } from '@tanstack/react-router'
import { type Invoice } from '@/lib/types'
import { type InvoiceFormValues } from '@/lib/validations'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { InvoiceForm } from '@/features/invoices/components/invoice-form'
import {
  useInvoice,
  useUpdateInvoice,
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

  const handleSubmit = async (data: InvoiceFormValues) => {
    await updateInvoice.mutateAsync(data)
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
