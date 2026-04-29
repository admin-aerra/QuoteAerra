import { useMemo } from 'react'
import { useParams, notFound } from '@tanstack/react-router'
import { Download, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ProposalViewer } from '@/features/quotations/components/builder/preview/proposal-viewer'
import { mapQuotationToProposal } from '@/features/quotations/components/builder/preview/utils'
import { useQuotation } from '@/features/quotations/hooks/use-quotations'

export function ExportPreviewPage() {
  const { id } = useParams({ from: '/_authenticated/quotations/$id/export/' })
  const { data: quotation, isLoading } = useQuotation(id)

  const proposal = useMemo(() => {
    if (!quotation) return null
    return mapQuotationToProposal(quotation)
  }, [quotation])

  if (isLoading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <Loader2 className='size-8 animate-spin text-primary' />
      </div>
    )
  }

  if (!quotation || !proposal) {
    throw notFound()
  }

  const handlePrint = () => {
    window.print()
  }

  const handleClose = () => {
    window.close()
  }

  return (
    <div className='min-h-screen bg-muted/30'>
      <style>
        {`
          @media print {
            @page {
              size: A4;
              margin: 0;
            }
            html, body {
              height: auto;
              overflow: visible;
              background: white !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
            .no-print {
              display: none !important;
            }
            .print-container {
              padding: 0 !important;
              overflow: visible !important;
              background: white !important;
            }
            .pages-container {
              display: block !important;
              gap: 0 !important;
              padding-bottom: 0 !important;
            }
            .a4-page {
              box-shadow: none !important;
              margin: 0 auto !important;
              transform: none !important;
              page-break-after: always;
              page-break-inside: avoid;
              height: auto !important;
              min-height: 0 !important;
              width: 210mm !important;
              overflow: visible !important;
            }
            .a4-page:last-child {
              page-break-after: avoid;
              padding-bottom: 20mm !important;
            }
            .a4-page:first-child {
              padding-top: 20mm !important;
            }
          }
        `}
      </style>
      <style>
        {`
          @media print {
            .print-content {
              orphans: 3;
              widows: 3;
            }
            .print-content p,
            .print-content ul,
            .print-content ol,
            .print-content table,
            .print-content blockquote {
              break-inside: avoid;
            }
            .print-content h1,
            .print-content h2,
            .print-content h3,
            .print-content h4 {
              break-after: avoid;
            }
            .print-content img {
              break-inside: avoid;
              max-width: 100% !important;
              height: auto !important;
            }
          }
        `}
      </style>

      {/* Toolbar */}
      <div className='no-print sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background/95 px-6 backdrop-blur-md'>
        <div className='flex items-center gap-4'>
          <Button variant='ghost' size='icon' onClick={handleClose}>
            <X className='size-5' />
          </Button>
          <Separator orientation='vertical' className='h-6' />
          <div>
            <h1 className='text-sm font-black tracking-widest uppercase'>
              Export Preview
            </h1>
            <p className='text-[10px] font-bold text-muted-foreground uppercase'>
              {proposal.title} · {proposal.clientName}
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          <Button size='sm' onClick={handlePrint} className='gap-2'>
            <Download className='size-4' />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Document Area */}
      <div className='print-container flex-1 overflow-auto py-12'>
        <ProposalViewer document={proposal} />
      </div>
    </div>
  )
}
