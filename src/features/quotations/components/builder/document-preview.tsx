import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Download,
  Maximize,
  Minus,
  Plus,
  Layout,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  ProposalViewer,
  type ProposalViewerHandle,
} from './preview/proposal-viewer'
import { useBuilderSave } from './use-builder-save'
import { useBuilderStore } from './use-builder-store'

export function DocumentPreview() {
  const { document, previewZoom, setPreviewZoom, activeSectionId } =
    useBuilderStore()
  const { saveDocument } = useBuilderSave()
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<ProposalViewerHandle>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const handleFitToWidth = useCallback(() => {
    if (!containerRef.current) return
    const container = containerRef.current
    const style = window.getComputedStyle(container)
    const paddingLeft = parseFloat(style.paddingLeft)
    const paddingRight = parseFloat(style.paddingRight)
    const paddingTop = parseFloat(style.paddingTop)
    const paddingBottom = parseFloat(style.paddingBottom)
    const availableWidth = container.clientWidth - paddingLeft - paddingRight
    const availableHeight = container.clientHeight - paddingTop - paddingBottom

    const a4WidthInMm = 210
    const a4HeightInMm = 297
    const mmToPx = 3.7795275591
    const a4WidthInPx = a4WidthInMm * mmToPx
    const a4HeightInPx = a4HeightInMm * mmToPx

    const scaleX = (availableWidth / a4WidthInPx) * 100
    const scaleY = (availableHeight / a4HeightInPx) * 100
    const scale = Math.min(scaleX, scaleY, 150)

    const finalZoom = Math.max(30, Math.round(scale))
    setPreviewZoom(finalZoom)
  }, [setPreviewZoom])

  const handlePageCountChange = useCallback((count: number) => {
    setTotalPages(count)
    setCurrentPage((prev) => Math.min(prev, count))
  }, [])

  useEffect(() => {
    if (!document?.sections) {
      setTotalPages(1)
      return
    }
    const visibleSections = document.sections.filter((s) => s.isVisible)
    setTotalPages(visibleSections.length)
  }, [document?.sections])

  useEffect(() => {
    // Initial fit to width on mount
    const timer = setTimeout(() => {
      handleFitToWidth()
    }, 100)
    return () => clearTimeout(timer)
  }, [handleFitToWidth])

  useEffect(() => {
    if (!containerRef.current) return

    const observer = new ResizeObserver(() => {
      // Auto-fit on resize if zoom was at a default or low
      if (previewZoom < 50) handleFitToWidth()
    })

    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [handleFitToWidth, previewZoom])

  // Scroll to active section when it changes
  useEffect(() => {
    if (activeSectionId) {
      // Small delay to ensure the section is rendered and offsets are computed
      const timer = setTimeout(() => {
        viewerRef.current?.scrollToSection(activeSectionId)
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [activeSectionId])

  if (!document) {
    return (
      <div className='flex h-full items-center justify-center bg-muted/5'>
        <p className='text-[10px] font-black tracking-[0.2em] text-muted-foreground uppercase opacity-40'>
          Preview Unavailable
        </p>
      </div>
    )
  }

  const handleExportPdf = async () => {
    if (!document || !document.quotationId) return

    setIsExporting(true)
    try {
      // Auto-save before opening the export preview tab
      await saveDocument()

      // Open export preview in new tab
      window.open(`/quotations/${document.quotationId}/export`, '_blank')
    } catch (_error) {
      // Failed to prepare export
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <TooltipProvider>
      <div className='flex h-full flex-col bg-muted/20'>
        <style>
          {`
            @media print {
              @page {
                size: A4;
                margin:0;
              }
              body {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
              .no-print {
                display: none !important;
              }
              .print-container {
                padding:0 !important;
                background: white !important;
              }
              .pages-container {
                display: block !important;
                gap:0 !important;
                padding-bottom:0 !important;
              }
              .a4-page {
                box-shadow: none !important;
                margin:0 !important;
                transform: none !important;
                page-break-after: always;
                page-break-inside: avoid;
                height: auto !important;
                min-height: 297mm !important;
                width: 210mm !important;
                overflow: visible !important;
              }
              .a4-page {
                padding: 12mm !important;
                padding-bottom: 15mm !important;
              }
              .a4-page:first-child {
                padding: 0 !important;
                padding-bottom: 0 !important;
              }
            }
          `}
        </style>
        {/* Preview Toolbar */}
        <div className='no-print z-10 flex h-12 shrink-0 items-center justify-between border-b bg-background px-4'>
          <div className='flex items-center gap-3'>
            <div className='flex items-center gap-2 rounded-md border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1'>
              <Layout className='size-3.5 text-cyan-500' />
              <span className='text-[10px] font-black tracking-wider text-cyan-600 uppercase'>
                Live Draft
              </span>
            </div>
            <Separator orientation='vertical' className='h-4' />
            <div className='flex items-center gap-2 text-muted-foreground'>
              <span className='text-[10px] font-bold tracking-widest uppercase opacity-60'>
                A4 Canvas
              </span>
            </div>
          </div>

          <div className='flex items-center gap-1'>
            <div className='mr-2 flex items-center rounded-lg bg-muted/50 p-0.5'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='size-7 shadow-none hover:bg-background'
                    onClick={() =>
                      setPreviewZoom(Math.max(25, previewZoom - 10))
                    }
                    disabled={previewZoom <= 25}
                  >
                    <Minus className='size-3.5' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Zoom Out</TooltipContent>
              </Tooltip>

              <span className='min-w-10 text-center font-mono text-[10px] font-black'>
                {previewZoom}%
              </span>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='size-7 shadow-none hover:bg-background'
                    onClick={() =>
                      setPreviewZoom(Math.min(200, previewZoom + 10))
                    }
                    disabled={previewZoom >= 200}
                  >
                    <Plus className='size-3.5' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Zoom In</TooltipContent>
              </Tooltip>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  className='size-8 hover:bg-muted'
                  onClick={handleFitToWidth}
                >
                  <Maximize className='size-4' />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Fit to Width</TooltipContent>
            </Tooltip>

            <Separator orientation='vertical' className='mx-1.5 h-4' />

            <div className='flex items-center gap-1'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='size-7 shadow-none hover:bg-background'
                    onClick={() => {
                      const newPage = Math.max(1, currentPage - 1)
                      setCurrentPage(newPage)
                      viewerRef.current?.scrollToPage(newPage)
                    }}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className='size-3.5' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Previous Page</TooltipContent>
              </Tooltip>

              <span className='min-w-12 text-center font-mono text-[10px] font-bold'>
                {currentPage} / {totalPages}
              </span>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='size-7 shadow-none hover:bg-background'
                    onClick={() => {
                      const newPage = Math.min(totalPages, currentPage + 1)
                      setCurrentPage(newPage)
                      viewerRef.current?.scrollToPage(newPage)
                    }}
                    disabled={currentPage >= totalPages}
                  >
                    <ChevronRight className='size-3.5' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Next Page</TooltipContent>
              </Tooltip>
            </div>

            <Separator orientation='vertical' className='mx-1.5 h-4' />

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='default'
                  size='sm'
                  className='h-8 gap-2 px-3 text-[10px] font-black tracking-widest uppercase'
                  onClick={handleExportPdf}
                  disabled={isExporting}
                >
                  {isExporting ? (
                    <Loader2 className='size-3.5 animate-spin' />
                  ) : (
                    <Download className='size-3.5' />
                  )}
                  {isExporting ? 'Preparing...' : 'Export'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export as PDF</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Preview Area */}
        <div
          ref={containerRef}
          className='custom-scrollbar flex flex-1 flex-col overflow-auto p-2 sm:p-3'
          style={{ scrollBehavior: 'smooth' }}
        >
          <ProposalViewer
            ref={viewerRef}
            document={document}
            previewZoom={previewZoom}
            onPageCountChange={handlePageCountChange}
          />
        </div>
      </div>
    </TooltipProvider>
  )
}
