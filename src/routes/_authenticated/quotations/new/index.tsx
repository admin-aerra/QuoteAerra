import { useEffect, useRef } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useNextQuotationNumber } from '@/lib/document-number'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { useCreateQuotation } from '@/features/quotations/hooks/use-quotations'
import { useSettings } from '@/features/settings/hooks/use-settings'

function NewQuotation() {
  const navigate = useNavigate()
  const { data: nextNumber } = useNextQuotationNumber()
  const { data: settings } = useSettings()
  const createMutation = useCreateQuotation()
  const hasCreated = useRef(false)

  useEffect(() => {
    if (nextNumber && settings && !hasCreated.current) {
      hasCreated.current = true

      createMutation.mutate(
        {
          number: nextNumber,
          client_id: null,
          client_name: 'Untitled Client',
          valid_until: new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
          ).toISOString(),
          currency: settings.default_currency || 'USD',
          status: 'draft',
          sections: [], // Initializing with empty sections, the builder will handle defaults
        },
        {
          onSuccess: (quotation) => {
            navigate({
              to: '/quotations/$id/edit',
              params: { id: quotation.id },
              replace: true,
            })
          },
          onError: () => {
            navigate({ to: '/quotations', replace: true })
          },
        }
      )
    }
  }, [nextNumber, settings, createMutation, navigate])

  return (
    <div className='flex h-screen flex-col overflow-hidden bg-background'>
      <Header fixed />
      <Main className='flex flex-1 flex-col items-center justify-center gap-6'>
        <div className='flex flex-col items-center gap-2'>
          <Loader2 className='h-8 w-8 animate-spin text-primary' />
          <p className='animate-pulse text-sm font-medium text-muted-foreground'>
            Preparing your workspace...
          </p>
        </div>
      </Main>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/new/')({
  component: NewQuotation,
})
