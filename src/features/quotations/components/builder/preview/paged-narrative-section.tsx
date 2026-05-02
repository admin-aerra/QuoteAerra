import { useEffect, useMemo } from 'react'
import type { ProposalDocument, ProposalSection } from '../types'
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BOTTOM_MARGIN_MM,
  FIRST_PAGE_HEADER_HEIGHT_PX,
  PAGE_PADDING_MM,
} from './constants'
import { ContentRenderer } from './content-renderer'
import { usePagedContent } from './use-paged-content'
import { replaceVariables } from './utils'

interface PagedNarrativeSectionProps {
  section: ProposalSection<'about' | 'terms'>
  document: ProposalDocument
  maxHeightPx: number
  onPageCountChange?: (count: number) => void
  registerPageRef: (pageNumber: number, el: HTMLDivElement | null) => void
  startPageNumber: number
}

export function PagedNarrativeSection({
  section,
  document,
  maxHeightPx,
  onPageCountChange,
  registerPageRef,
  startPageNumber,
}: PagedNarrativeSectionProps) {
  const data = section.data as { content: string }
  const processedContent = replaceVariables(data.content ?? '', document)

  const themeStyles = useMemo(
    () => ({
      '--p-primary': document.theme.primaryColor,
      '--p-secondary': document.theme.secondaryColor,
      '--p-heading-font': document.theme.headingFont,
      '--p-body-font': document.theme.bodyFont,
    }),
    [
      document.theme.primaryColor,
      document.theme.secondaryColor,
      document.theme.headingFont,
      document.theme.bodyFont,
    ]
  )

  const spacing = document.theme.spacing
  const contentClassName = useMemo(() => {
    return [
      'prose max-w-none font-(family-name:--p-body-font) prose-p:leading-relaxed',
      spacing === 'compact' &&
        '-my-2 prose-sm prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-2.5',
      spacing === 'standard' &&
        '-my-1 prose-base prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-0.5',
      spacing === 'spacious' &&
        '-my-1.5 prose-lg prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-1',
    ]
      .filter(Boolean)
      .join(' ')
  }, [spacing])

  const { pages } = usePagedContent(
    processedContent,
    maxHeightPx,
    FIRST_PAGE_HEADER_HEIGHT_PX,
    themeStyles,
    contentClassName
  )

  useEffect(() => {
    onPageCountChange?.(pages.length)
  }, [pages.length, onPageCountChange])

  return (
    <>
      {pages.map((pageHtml, idx) => (
        <div
          key={`${section.id}-page-${idx}`}
          ref={(el) => registerPageRef(startPageNumber + idx, el)}
          data-page-section={section.id}
          data-page-type={section.type}
          className='light relative mx-auto a4-page bg-white text-slate-950 shadow-[0_30px_70px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out selection:bg-primary/20 print:h-auto print:min-h-0 print:shadow-none'
          style={{
            width: `${A4_WIDTH_MM}mm`,
            minHeight: `${A4_HEIGHT_MM}mm`,
            overflow: 'hidden',
            padding: `${PAGE_PADDING_MM}mm`,
            paddingBottom: `${BOTTOM_MARGIN_MM}mm`,
          }}
        >
          <div className='section-content min-h-full w-full'>
            {idx === 0 && (
              <h2
                className='mb-4 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-4xl font-extrabold tracking-tight'
                style={{ color: 'var(--p-primary)' }}
              >
                {section.label}
              </h2>
            )}
            <ContentRenderer content={pageHtml} size={document.theme.spacing} />
          </div>
        </div>
      ))}
    </>
  )
}
