import { useNavigate } from '@tanstack/react-router'
import { type InvoiceFormValues } from '@/lib/validations'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { InvoiceForm } from '@/features/invoices/components/invoice-form'
import {
  useCreateInvoice,
  type InvoiceInsertInput,
} from '@/features/invoices/hooks/use-invoices'

export function NewInvoiceView() {
  const navigate = useNavigate()
  const createInvoice = useCreateInvoice()

  const handleSubmit = async (values: InvoiceFormValues) => {
    const { line_items, ...invoiceData } = values
    await createInvoice.mutateAsync(
      invoiceData as unknown as InvoiceInsertInput
    )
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
