import { createFileRoute } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { QuotationForm } from '@/features/quotations/components/quotation-form'

export const Route = createFileRoute('/_authenticated/quotations/new/')({
  component: () => (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <QuotationForm mode='create' />
      </Main>
    </>
  ),
})
