import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { hexToRgb } from '@/lib/utils'
import type { ProposalDocument, ProposalSection } from '../types'
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BOTTOM_MARGIN_MM,
  PAGE_PADDING_MM,
  USABLE_HEIGHT_PX,
} from './constants'
import { ContactPreview } from './contact-preview'
import { CoverPreview } from './cover-page-preview'
import { PagedNarrativeSection } from './paged-narrative-section'
import { PagedPricingSection } from './paged-pricing-section'
import { PagedScopeSection } from './paged-scope-section'
import { PagedTimelineSection } from './paged-timeline-section'

export interface ProposalViewerHandle {
  scrollToPage: (pageNumber: number) => void
  scrollToSection: (sectionId: string) => void
  getPageCount: () => number
}

interface ProposalViewerProps {
  document: ProposalDocument
  previewZoom?: number
  onPageCountChange?: (count: number) => void
}

/**
 * Main viewer component for proposal documents.
 * Handles the paged layout of different proposal sections and manages print styles.
 * Supports dynamic page counting for sections that span multiple A4 pages.
 */
export const ProposalViewer = forwardRef<
  ProposalViewerHandle,
  ProposalViewerProps
>(function ProposalViewer(
  { document, previewZoom = 100, onPageCountChange },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const [sectionPageCounts, setSectionPageCounts] = useState<
    Record<string, number>
  >({})

  const visibleSections = useMemo(
    () => (document.sections ?? []).filter((s) => s.isVisible),
    [document.sections]
  )

  // Calculate total pages and page offsets
  const { totalPages, sectionOffsets } = useMemo(() => {
    let currentOffset = 1
    const offsets: Record<string, number> = {}

    visibleSections.forEach((section) => {
      offsets[section.id] = currentOffset
      const count = sectionPageCounts[section.id] || 1
      currentOffset += count
    })

    return {
      totalPages: Math.max(0, currentOffset - 1),
      sectionOffsets: offsets,
    }
  }, [visibleSections, sectionPageCounts])

  useEffect(() => {
    onPageCountChange?.(totalPages)
  }, [totalPages, onPageCountChange])

  const scrollToPageFunc = (pageNumber: number) => {
    const pageEl = pageRefs.current.get(pageNumber)
    if (pageEl) {
      pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  useImperativeHandle(
    ref,
    () => ({
      scrollToPage: scrollToPageFunc,
      scrollToSection: (sectionId: string) => {
        const startPage = sectionOffsets[sectionId]
        if (startPage !== undefined) {
          scrollToPageFunc(startPage)
        }
      },
      getPageCount: () => totalPages,
    }),
    [sectionOffsets, totalPages]
  )

  const { theme } = document

  const containerStyle = useMemo(() => {
    const spacingMap = {
      compact: '12',
      standard: '16',
      spacious: '24',
    }

    const scale = previewZoom / 100
    return {
      transform: `scale(${scale})`,
      transformOrigin: 'top center',
      '--p-primary': theme?.primaryColor ?? '#3b82f6',
      '--p-primary-rgb': hexToRgb(theme?.primaryColor),
      '--p-secondary': theme?.secondaryColor ?? '#64748b',
      '--p-heading-font': theme?.headingFont ?? 'Inter',
      '--p-body-font': theme?.bodyFont ?? 'Inter',
      '--p-spacing': spacingMap[theme?.spacing ?? 'standard'],
    }
  }, [theme, previewZoom])

  const registerPageRef = (pageNumber: number, el: HTMLDivElement | null) => {
    if (el) {
      pageRefs.current.set(pageNumber, el)
    } else {
      pageRefs.current.delete(pageNumber)
    }
  }

  const registerSectionRef = (sectionId: string, el: HTMLDivElement | null) => {
    if (el) {
      sectionRefs.current.set(sectionId, el)
    } else {
      sectionRefs.current.delete(sectionId)
    }
  }

  const handleSectionPageCountChange = (sectionId: string, count: number) => {
    setSectionPageCounts((prev) => {
      if (prev[sectionId] === count) return prev
      return { ...prev, [sectionId]: count }
    })
  }

  const renderSection = (section: ProposalSection) => {
    const startPage = sectionOffsets[section.id]

    if (section.type === 'about' || section.type === 'terms') {
      return (
        <PagedNarrativeSection
          key={section.id}
          section={section as ProposalSection<'about' | 'terms'>}
          document={document}
          maxHeightPx={USABLE_HEIGHT_PX}
          onPageCountChange={(count: number) =>
            handleSectionPageCountChange(section.id, count)
          }
          registerPageRef={registerPageRef}
          startPageNumber={startPage}
        />
      )
    }

    if (section.type === 'scope') {
      return (
        <PagedScopeSection
          key={section.id}
          section={section as ProposalSection<'scope'>}
          document={document}
          maxHeightPx={USABLE_HEIGHT_PX}
          onPageCountChange={(count: number) =>
            handleSectionPageCountChange(section.id, count)
          }
          registerPageRef={registerPageRef}
          startPageNumber={startPage}
        />
      )
    }

    if (section.type === 'pricing') {
      return (
        <PagedPricingSection
          key={section.id}
          section={section as ProposalSection<'pricing'>}
          document={document}
          maxHeightPx={USABLE_HEIGHT_PX}
          onPageCountChange={(count: number) =>
            handleSectionPageCountChange(section.id, count)
          }
          registerPageRef={registerPageRef}
          startPageNumber={startPage}
        />
      )
    }

    if (section.type === 'timeline') {
      return (
        <PagedTimelineSection
          key={section.id}
          section={section as ProposalSection<'timeline'>}
          document={document}
          maxHeightPx={USABLE_HEIGHT_PX}
          onPageCountChange={(count: number) =>
            handleSectionPageCountChange(section.id, count)
          }
          registerPageRef={registerPageRef}
          startPageNumber={startPage}
        />
      )
    }

    const isCover = section.type === 'cover'

    return (
      <div
        key={section.id}
        ref={(el) => registerPageRef(startPage, el)}
        data-page-section={section.id}
        data-page-type={section.type}
        className='light relative mx-auto a4-page bg-white text-slate-950 shadow-[0_30px_70px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out selection:bg-primary/20 print:h-auto print:min-h-0 print:shadow-none'
        style={{
          width: `${A4_WIDTH_MM}mm`,
          minHeight: `${A4_HEIGHT_MM}mm`,
          overflow: 'hidden',
          padding: isCover ? 0 : `${PAGE_PADDING_MM}mm`,
          paddingBottom: isCover ? 0 : `${BOTTOM_MARGIN_MM}mm`,
        }}
      >
        <div
          ref={(el) => registerSectionRef(section.id, el)}
          className='section-content min-h-full w-full'
        >
          {(() => {
            switch (section.type) {
              case 'cover':
                return <CoverPreview section={section} />
              case 'contact':
                return (
                  <ContactPreview section={section} document={document} />
                )
              default:
                return (
                  <div className='p-4'>
                    <h2 className='font-(family-name:--p-heading-font) text-2xl font-bold'>
                      {section.label}
                    </h2>
                    <p className='mt-2 text-muted-foreground'>
                      Preview for {section.type} is coming soon.
                    </p>
                  </div>
                )
            }
          })()}
        </div>
      </div>
    )
  }

  if (visibleSections.length === 0) {
    return (
      <div className='flex a4-page items-center justify-center bg-muted/10'>
        <p className='text-sm text-muted-foreground italic opacity-60'>
          No content sections found in this document.
        </p>
      </div>
    )
  }

  return (
    <div className='proposal-viewer-root flex min-h-full items-start justify-center'>
      <style>
        {`
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              height: auto !important;
            }
            .break-before-page {
              break-before: page;
              page-break-before: always;
            }
            .a4-page {
              page-break-after: always;
              page-break-inside: avoid;
              box-shadow: none !important;
              margin: 0 !important;
              transform: none !important;
              height: ${A4_HEIGHT_MM}mm !important;
            }
            .a4-page:last-child {
              page-break-after: auto;
            }
            .a4-page:not([data-page-type="cover"]) {
              padding: ${PAGE_PADDING_MM}mm !important;
              padding-bottom: ${BOTTOM_MARGIN_MM}mm !important;
            }
            .a4-page[data-page-type="cover"],
            .a4-page:first-child {
              padding: 0 !important;
              padding-bottom: 0 !important;
            }
            .pages-container {
              display: block !important;
              gap: 0 !important;
              padding: 0 !important;
            }
            .no-print {
              display: none !important;
            }
            .section-content {
              orphans: 3;
              widows: 3;
            }
            .section-content > * {
              break-inside: avoid;
            }
            .section-content p,
            .section-content ul,
            .section-content ol,
            .section-content table {
              break-inside: avoid;
            }
            .section-content h1,
            .section-content h2,
            .section-content h3,
            .section-content h4 {
              break-after: avoid;
            }
          }
        `}
      </style>
      <div
        ref={containerRef}
        className='pages-container light flex flex-col gap-8 pb-20 text-slate-950'
        style={containerStyle}
      >
        {visibleSections.map((section) => renderSection(section))}

        {totalPages > 1 && (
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
