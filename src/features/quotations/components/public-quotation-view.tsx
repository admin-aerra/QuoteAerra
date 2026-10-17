import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Download, Minus, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { type QuotationData } from '@/features/quotations/hooks/use-quotations'
import { convertQuotationToProposal } from '../lib/proposal-converter'
import { ProposalViewer } from './builder/preview/proposal-viewer'

interface PublicQuotationViewProps {
  token: string
}

export function PublicQuotationView({ token }: PublicQuotationViewProps) {
  const isMobile = useIsMobile()
  const [previewZoom, setPreviewZoom] = useState(isMobile ? 50 : 100)

  const {
    data: quotation,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['public-quotation', token],
    queryFn: async () => {
      // Look up the share token first (public RLS policy allows this)
      const { data: tokenData, error: tokenError } = await supabase
        .from('share_tokens')
        .select('entity_id')
        .eq('token', token)
        .single()

      if (tokenError) throw tokenError

      // Fetch the quotation by entity_id (also public via the token policy chain)
      const { data: quotation, error: qtError } = await supabase
        .from('quotations')
        .select('*')
        .eq('id', tokenData.entity_id)
        .single()

      if (qtError) throw qtError
      return quotation
    },
  })

  const proposalDocument = useMemo(() => {
    if (!quotation) return null
    return convertQuotationToProposal(quotation as QuotationData)
  }, [quotation])

  useEffect(() => {
    if (quotation) {
      supabase
        .from('quotations')
        .update({ viewed_at: new Date().toISOString() })
        .eq('id', quotation.id)
        .then()
    }
  }, [quotation])

  const handleZoomIn = () => setPreviewZoom((prev) => Math.min(prev + 10, 200))
  const handleZoomOut = () => setPreviewZoom((prev) => Math.max(prev - 10, 30))
  const handleResetZoom = () => setPreviewZoom(100)

  const handleDownload = () => {
    window.print()
  }

  if (isLoading) {
    return (
      <div className='flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4'>
        <Skeleton className='h-[800px] w-full max-w-[800px] rounded-lg' />
      </div>
    )
  }

  if (error || !quotation || !proposalDocument)
    return (
      <div className='flex min-h-screen items-center justify-center p-4'>
        <Card className='mx-auto max-w-md'>
          <CardContent className='pt-6 text-center'>
            <h2 className='text-xl font-bold'>Quotation Unavailable</h2>
            <p className='mt-2 text-muted-foreground'>
              This quotation is no longer available or has expired. Please
              contact the sender for more information.
            </p>
          </CardContent>
        </Card>
      </div>
    )

  return (
    <div className='flex min-h-screen flex-col bg-muted/30'>
      {/* Public Header */}
      <header className='no-print sticky top-0 z-30 border-b bg-background/80 px-4 py-3 backdrop-blur-md'>
        <div className='mx-auto flex max-w-5xl items-center justify-between'>
          <div className='flex flex-col'>
            <h1 className='text-sm font-bold sm:text-lg'>{quotation.number}</h1>
            <p className='text-[10px] tracking-wider text-muted-foreground uppercase sm:text-xs'>
              {quotation.client_name?.trim() === 'Untitled Client' ||
              !quotation.client_name?.trim()
                ? 'No client selected'
                : quotation.client_name}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              className='h-8 px-3 text-xs sm:h-9 sm:px-4 sm:text-sm'
              onClick={handleDownload}
            >
              <Download className='me-2 h-3.5 w-3.5 sm:h-4 sm:w-4' />
              Download PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Preview Area */}
      <main className='relative flex flex-1 flex-col p-4 sm:p-8 lg:p-12'>
        {/* Floating Controls */}
        <div className='no-print fixed bottom-8 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-background/80 p-1.5 shadow-xl backdrop-blur-md transition-all hover:bg-background'>
          <TooltipProvider delayDuration={0}>
            <div className='flex items-center gap-1'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='h-8 w-8 rounded-full'
                    onClick={handleZoomOut}
                    disabled={previewZoom <= 30}
                  >
                    <Minus className='h-4 w-4' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side='top'>Zoom Out</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    className='h-8 min-w-[3rem] rounded-full px-2 text-xs font-medium'
                    onClick={handleResetZoom}
                  >
                    {previewZoom}%
                  </Button>
                </TooltipTrigger>
                <TooltipContent side='top'>Reset Zoom</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='h-8 w-8 rounded-full'
                    onClick={handleZoomIn}
                    disabled={previewZoom >= 200}
                  >
                    <Plus className='h-4 w-4' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side='top'>Zoom In</TooltipContent>
              </Tooltip>
            </div>

            <Separator orientation='vertical' className='mx-1 h-6' />

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-8 w-8 rounded-full'
                  onClick={handleDownload}
                >
                  <Download className='h-4 w-4' />
                </Button>
              </TooltipTrigger>
              <TooltipContent side='top'>Download PDF</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className='mx-auto w-full max-w-[1000px]'>
          <ProposalViewer
            document={proposalDocument}
            previewZoom={previewZoom}
          />
        </div>
      </main>

      {/* Footer Branding */}
      <footer className='no-print border-t bg-background p-6 text-center text-xs text-muted-foreground'>
        <p>Powered by QMaker Proposal Systems</p>
      </footer>
    </div>
  )
}
