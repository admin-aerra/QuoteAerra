import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import { hexToRgb } from '@/lib/utils'
import type { ProposalDocument, ProposalSection } from '../types'
import { AboutPreview } from './about-preview'
import { CoverPreview } from './cover-page-preview'
import { PricingPreview } from './pricing-preview'
import { ScopePreview } from './scope-preview'
import { TermsPreview } from './terms-preview'
import { TimelinePreview } from './timeline-preview'

export interface ProposalViewerHandle {
  scrollToPage: (pageNumber: number) => void
  getPageCount: () => number
}

interface ProposalViewerProps {
  document: ProposalDocument
  previewZoom?: number
  onPageCountChange?: (count: number) => void
}

const PAGE_PADDING_MM = 12
const BOTTOM_MARGIN_MM = 15

export const ProposalViewer = forwardRef<
  ProposalViewerHandle,
  ProposalViewerProps
>(function ProposalViewer(
  { document, previewZoom = 100, onPageCountChange },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const contentRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  const visibleSections = useMemo(
    () => (document.sections ?? []).filter((s) => s.isVisible),
    [document.sections]
  )
  const pageCount = visibleSections.length

  useEffect(() => {
    onPageCountChange?.(pageCount)
  }, [pageCount, onPageCountChange])

  useImperativeHandle(ref, () => ({
    scrollToPage: (pageNumber: number) => {
      const pageEl = pageRefs.current.get(pageNumber)
      if (pageEl) {
        pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    getPageCount: () => pageCount,
  }))

  const { theme } = document

  const spacingMap = {
    compact: '12',
    standard: '16',
    spacious: '24',
  }

  const scale = previewZoom / 100
  const containerStyle = {
    transform: `scale(${scale})`,
    transformOrigin: 'top center',
    '--p-primary': theme.primaryColor,
    '--p-primary-rgb': hexToRgb(theme.primaryColor),
    '--p-secondary': theme.secondaryColor,
    '--p-heading-font': theme.headingFont,
    '--p-body-font': theme.bodyFont,
    '--p-spacing': spacingMap[theme.spacing],
  }

  const registerPageRef = (pageNumber: number, el: HTMLDivElement | null) => {
    if (el) {
      pageRefs.current.set(pageNumber, el)
    }
  }

  const registerContentRef = (sectionId: string, el: HTMLDivElement | null) => {
    if (el) {
      contentRefs.current.set(sectionId, el)
    }
  }

  const renderSection = (section: ProposalSection) => {
    switch (section.type) {
      case 'cover':
        return <CoverPreview section={section} />
      case 'about':
        return <AboutPreview section={section} />
      case 'scope':
        return <ScopePreview section={section} />
      case 'timeline':
        return <TimelinePreview section={section} />
      case 'pricing':
        return <PricingPreview section={section} />
      case 'terms':
        return <TermsPreview section={section} />
      default:
        return (
          <div className='p-4'>
            <h2 className='font-(family-name:--p-heading-font) text-xl font-bold'>
              {section.label}
            </h2>
            <p className='mt-2 text-muted-foreground'>
              Preview for {section.type} is coming soon.
            </p>
          </div>
        )
    }
  }

  if (visibleSections.length === 0) {
    return (
      <div className='flex a4-page items-center justify-center bg-muted/10'>
        <p className='text-sm text-muted-foreground'>
          No content sections found
        </p>
      </div>
    )
  }

  return (
    <div className='proposal-viewer-root flex items-start justify-center min-h-full'>
      <style>
        {`
          .break-inside-avoid-page {
            break-inside: avoid-page;
          }
          @media print {
            .break-inside-avoid-page {
              break-inside: avoid-page;
            }
          }
        `}
      </style>
      <div
        ref={containerRef}
        className='pages-container flex flex-col gap-8 pb-20'
        style={containerStyle}
      >
      {visibleSections.map((section, idx) => {
        const isCover = section.type === 'cover'

        return (
          <div
            key={section.id}
            ref={(el) => registerPageRef(idx + 1, el)}
            data-page-section={section.id}
            className='relative mx-auto a4-page overflow-y-auto bg-white shadow-[0_30px_70px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out selection:bg-primary/20 print:h-auto print:min-h-0 print:overflow-visible print:shadow-none'
            style={{
              width: '210mm',
              minHeight: '297mm',
              padding: isCover ? 0 : `${PAGE_PADDING_MM}mm`,
              paddingBottom: isCover ? 0 : `${BOTTOM_MARGIN_MM}mm`,
            }}
          >
            <div
              ref={(el) => registerContentRef(section.id, el)}
              className='min-h-full w-full'
            >
              {renderSection(section)}
            </div>

            <div className='no-print absolute right-8 bottom-6 text-[10px] font-black tracking-[0.3em] text-muted-foreground/20 uppercase'>
              Page {idx + 1}
            </div>
          </div>
        )
      })}

      {pageCount > 1 && (
        <div className='no-print flex items-center gap-4 py-4 opacity-30'>
          <div className='h-px w-12 bg-muted-foreground/30' />
          <span className='text-[10px] font-black tracking-[0.4em] text-muted-foreground uppercase'>
            End of Document
          </span>
          <div className='h-px w-12 bg-muted-foreground/30' />
        </div>
      )}
      </div>
    </div>
  )
})
