import { useEffect, useRef, useState } from 'react'
import { hexToRgb } from '@/lib/utils'
import type { ProposalDocument, ProposalSection } from '../types'
import { CoverPreview } from './cover-page-preview'
import { AboutPreview } from './about-preview'
import { ScopePreview } from './scope-preview'
import { PricingPreview } from './pricing-preview'

interface ProposalViewerProps {
  document: ProposalDocument
  previewZoom?: number
}

export function ProposalViewer({
  document,
  previewZoom = 100,
}: ProposalViewerProps) {
  const { theme } = document
  const visibleSections = document.sections.filter((s) => s.isVisible)
  const measurementRef = useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = useState(0)

  // Update content height whenever document or sections change
  useEffect(() => {
    if (measurementRef.current) {
      setContentHeight(measurementRef.current.scrollHeight)
    }
  }, [document, visibleSections])

  // Spacing presets mapping
  const spacingMap = {
    compact: '12',
    standard: '16',
    spacious: '24',
  }

  const mmToPx = 3.7795275591 // Standard 96 DPI conversion for mm to px
  const pageHeightPx = 297 * mmToPx
  const numPages = Math.max(1, Math.ceil(contentHeight / pageHeightPx))

  // Shared content component to ensure consistency between measurement and render
  const content = (
    <div className='flex flex-col'>
      {visibleSections.map((section, index) => (
        <div key={section.id} className='group relative'>
          {/* Section Content */}
          <div className='break-inside-avoid print:break-inside-avoid'>
            {renderSection(section)}
          </div>

          {/* Page Break Indicator (Simulation) */}
          {index > 0 && (
            <div className='no-print absolute -top-px right-0 left-0 border-t border-dashed border-muted-foreground/10 transition-colors group-hover:border-primary/20' />
          )}
        </div>
      ))}
    </div>
  )

  return (
    <>
      {/* Measurement Layer (Hidden from view but present in DOM to calculate height) */}
      <div
        ref={measurementRef}
        className='invisible absolute -z-50 pointer-events-none overflow-hidden'
        style={{ width: '210mm' }}
      >
        {/* We need to apply the same theme variables here to ensure accurate height calculation */}
        <div
          style={
            {
              '--p-spacing': `${spacingMap[theme.spacing]}`,
              '--p-body-font': theme.bodyFont,
              '--p-heading-font': theme.headingFont,
            } as Record<string, string | number>
          }
        >
          {content}
        </div>
      </div>

      <div
        className='pages-container flex flex-col gap-10 items-center pb-20'
        style={
          {
            transform: `scale(${previewZoom / 100})`,
            transformOrigin: 'top center',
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
        {Array.from({ length: numPages }).map((_, i) => (
          <div
            key={i}
            className='a4-page relative mx-auto bg-white shadow-[0_30px_70px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out selection:bg-primary/20 print:shadow-none overflow-hidden'
            style={{
              width: '210mm',
              height: '297mm',
              minHeight: '297mm',
            }}
          >
            {/* Viewport window into the content */}
            <div style={{ transform: `translateY(-${i * 297}mm)` }}>
              {content}
            </div>

            {/* Page Number Indicator */}
            <div className='no-print absolute bottom-6 right-8 text-[10px] font-black tracking-[0.3em] text-muted-foreground/20 uppercase'>
              Page {i + 1}
            </div>

            {/* Visual crop line for the last page if it's partially empty */}
            {i === numPages - 1 && contentHeight < (i + 1) * pageHeightPx && (
               <div 
                 className="no-print absolute bottom-0 left-0 right-0 h-px border-t border-dashed border-muted-foreground/5"
                 style={{ top: `${(contentHeight % pageHeightPx) / mmToPx}mm` }}
               />
            )}
          </div>
        ))}

        {numPages > 1 && (
          <div className='no-print flex items-center gap-4 py-4 opacity-30'>
            <div className='h-px w-12 bg-muted-foreground/30' />
            <span className='text-[10px] font-black tracking-[0.4em] text-muted-foreground uppercase'>
              End of Document
            </span>
            <div className='h-px w-12 bg-muted-foreground/30' />
          </div>
        )}
      </div>
    </>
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
