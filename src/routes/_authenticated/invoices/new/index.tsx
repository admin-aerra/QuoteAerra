import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { type InvoiceFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { InvoiceForm } from '@/features/invoices/components/invoice-form'
import { useCreateInvoice } from '@/features/invoices/hooks/use-invoices'

function NewInvoice() {
  const navigate = useNavigate()
  const createInvoice = useCreateInvoice()

  const handleSubmit = async (data: InvoiceFormValues) => {
    await createInvoice.mutateAsync(data as any)
    navigate({ to: '/invoices' })
  }

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <InvoiceForm
          mode='create'
          onSubmit={handleSubmit}
          isSubmitting={createInvoice.isPending}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/invoices/new/')({
  component: NewInvoice,
})
