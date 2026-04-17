import { useCallback, useEffect, useRef } from 'react'
import { Download, Maximize, Minus, Plus } from 'lucide-react'
import { downloadProposalPDF } from '@/lib/pdf/proposal-pdf'
import { hexToRgb } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { ProposalSection } from './types'
import { useBuilderStore } from './use-builder-store'
import { CoverPreview } from './preview/cover-page-preview'
import { AboutPreview } from './preview/about-preview'
import { ScopePreview } from './preview/scope-preview'
import { PricingPreview } from './preview/pricing-preview'

export function DocumentPreview() {
  const { document, previewZoom, setPreviewZoom } = useBuilderStore()
  const containerRef = useRef<HTMLDivElement>(null)

  const handleFitToWidth = useCallback(() => {
    if (!containerRef.current) return
    const padding = 80 // Increased padding for better visual comfort
    const availableWidth = containerRef.current.clientWidth - padding
    const a4WidthInMm = 210
    const mmToPx = 3.7795275591 // Standard 96 DPI conversion
    const a4WidthInPx = a4WidthInMm * mmToPx
    const scale = (availableWidth / a4WidthInPx) * 100
    setPreviewZoom(Math.min(100, Math.round(scale))) // Don't exceed 100% on fit
  }, [setPreviewZoom])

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

  if (!document) {
    return (
      <div className='flex h-full items-center justify-center bg-muted/5'>
        <p className='text-[10px] font-black tracking-[0.2em] text-muted-foreground uppercase opacity-40'>
          Preview Unavailable
        </p>
      </div>
    )
  }

  const { theme } = document
  const visibleSections = document.sections.filter((s) => s.isVisible)

  // Spacing presets mapping
  const spacingMap = {
    compact: '12',
    standard: '16',
    spacious: '24',
  }

  return (
    <TooltipProvider>
      <div className='flex h-full flex-col bg-muted/20'>
        <style>
          {`
            @media print {
              @page {
                size: A4;
                margin: 0;
              }
              body {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
              .no-print {
                display: none !important;
              }
              .print-container {
                padding: 0 !important;
                background: white !important;
              }
              .a4-page {
                box-shadow: none !important;
                margin: 0 !important;
                transform: none !important;
              }
            }
          `}
        </style>
        {/* Preview Toolbar */}
        <div className='no-print z-10 flex h-12 shrink-0 items-center justify-between border-b bg-background px-4'>
          <div className='flex items-center gap-3'>
            <div className='flex items-center gap-2 rounded-md border border-cyan-500/20 bg-cyan-500/10 px-2 py-1'>
              <div className='size-1.5 animate-pulse rounded-full bg-cyan-500' />
              <span className='text-[10px] font-black tracking-wider text-cyan-600 uppercase'>
                Live Draft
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

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='default'
                  size='sm'
                  className='h-8 gap-2 px-3 text-[10px] font-black tracking-widest uppercase'
                  onClick={() => downloadProposalPDF(document)}
                >
                  <Download className='size-3.5' />
                  Export
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export as PDF</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Preview Area */}
        <div
          ref={containerRef}
          className='custom-scrollbar print-container flex-1 overflow-auto p-12'
          style={{ scrollBehavior: 'smooth' }}
        >
          <div
            className='a4-page mx-auto bg-white shadow-[0_30px_70px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out selection:bg-primary/20'
            style={
              {
                transform: `scale(${previewZoom / 100})`,
                transformOrigin: 'top center',
                width: '210mm',
                minHeight: '297mm',
                // Dynamic Theme Variables
                '--p-primary': theme.primaryColor,
                '--p-primary-rgb': hexToRgb(theme.primaryColor),
                '--p-secondary': theme.secondaryColor,
                '--p-heading-font': theme.headingFont,
                '--p-body-font': theme.bodyFont,
                '--p-spacing': `${spacingMap[theme.spacing]}`,
              } as Record<string, string | number>
            }
          >
            {visibleSections.map((section, index) => (
              <div key={section.id} className='group relative'>
                {/* Section Content */}
                <div className='break-inside-avoid print:break-inside-avoid'>
                  {renderSection(section)}
                </div>

                {/* Page Break Indicator (Simulation) */}
                {index > 0 && (
                  <div className='absolute -top-px right-0 left-0 border-t border-dashed border-muted-foreground/10 transition-colors group-hover:border-primary/20' />
                )}
              </div>
            ))}

            {/* Visual Page 2 Indicator */}
            <div
              className='pointer-events-none absolute right-0 left-0 border-t-2 border-dashed border-blue-500/10'
              style={{ top: '297mm' }}
            >
              <span className='absolute top-3 left-8 text-[9px] font-black tracking-[0.4em] text-blue-500/20 uppercase'>
                End of Page 1
              </span>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

function renderSection(section: ProposalSection) {
  switch (section.type) {
    case 'cover':
      return <CoverPreview section={section} />
    case 'about':
      return <AboutPreview section={section} />
    case 'scope':
      return <ScopePreview section={section} />
    case 'pricing':
      return <PricingPreview section={section} />
    default:
      return (
        <div className='p-16'>
          <h2 className='font-(family-name:--p-heading-font) text-2xl font-bold'>
            {section.label}
          </h2>
          <p className='mt-4 text-muted-foreground'>
            Preview for {section.type} is coming soon.
          </p>
        </div>
      )
  }
}
