import { useNavigate } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  InvoiceForm,
  type InvoiceSubmitPayload,
} from '@/features/invoices/components/invoice-form'
import {
  useCreateInvoice,
  type InvoiceInsertInput,
} from '@/features/invoices/hooks/use-invoices'

export function NewInvoiceView() {
  const navigate = useNavigate()
  const createInvoice = useCreateInvoice()

  const handleSubmit = async (values: InvoiceSubmitPayload) => {
    await createInvoice.mutateAsync(
      values as unknown as InvoiceInsertInput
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
