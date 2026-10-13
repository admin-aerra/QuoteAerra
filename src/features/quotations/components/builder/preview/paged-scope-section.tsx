import { useEffect, useMemo } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cn } from '@/lib/utils'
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

interface PagedScopeSectionProps {
  section: ProposalSection<'scope'>
  document: ProposalDocument
  maxHeightPx: number
  onPageCountChange?: (count: number) => void
  registerPageRef: (pageNumber: number, el: HTMLDivElement | null) => void
  startPageNumber: number
}

export function PagedScopeSection({
  section,
  document,
  maxHeightPx,
  onPageCountChange,
  registerPageRef,
  startPageNumber,
}: PagedScopeSectionProps) {
  const data = section.data
  const spacing = document.theme.spacing

  // Dynamic spacing classes based on theme selection
  const s = useMemo(
    () => ({
      mb_xs:
        spacing === 'compact'
          ? 'mb-0.5'
          : spacing === 'spacious'
            ? 'mb-2'
            : 'mb-1',
      mb_sm:
        spacing === 'compact'
          ? 'mb-1'
          : spacing === 'spacious'
            ? 'mb-3'
            : 'mb-2',
      mb_md:
        spacing === 'compact'
          ? 'mb-3'
          : spacing === 'spacious'
            ? 'mb-6'
            : 'mb-4',
      mb_lg:
        spacing === 'compact'
          ? 'mb-4'
          : spacing === 'spacious'
            ? 'mb-10'
            : 'mb-8',
      pb_sm:
        spacing === 'compact'
          ? 'pb-1'
          : spacing === 'spacious'
            ? 'pb-3'
            : 'pb-2',
      mt_md:
        spacing === 'compact'
          ? 'mt-4'
          : spacing === 'spacious'
            ? 'mt-8'
            : 'mt-6',
      mt_lg:
        spacing === 'compact'
          ? 'mt-6'
          : spacing === 'spacious'
            ? 'mt-12'
            : 'mt-8',
      gap:
        spacing === 'compact'
          ? 'gap-2'
          : spacing === 'spacious'
            ? 'gap-6'
            : 'gap-4',
      p: spacing === 'compact' ? 'p-3' : spacing === 'spacious' ? 'p-8' : 'p-6',
    }),
    [spacing]
  )

  // Convert structured SOW data into a flat list of top-level HTML strings
  const sowHtml = useMemo(() => {
    const blocks: string[] = []

    // 1. Executive Summary
    if (data.summary) {
      blocks.push(
        renderToStaticMarkup(
          <h3
            className={cn(
              'text-xs font-black tracking-widest text-black uppercase',
              s.mb_sm || 'pb-2',
              s.mb_sm,
              s.mt_md
            )}
          >
            Executive Summary
          </h3>
        ),
        data.summary.trim()
      )
    }

    // 2. In-Scope Services
    if (data.categories?.length > 0) {
      blocks.push(
        renderToStaticMarkup(
          <h3
            className={cn(
              'text-xs font-black tracking-widest text-black uppercase',
              s.mb_sm || 'pb-2',
              s.mb_sm,
              s.mt_lg
            )}
          >
            In-Scope Services
          </h3>
        )
      )

      data.categories.forEach((category) => {
        blocks.push(
          renderToStaticMarkup(
            <h4
              className={cn(
                'font-semibold text-muted-foreground',
                s.mt_md,
                s.mb_sm
              )}
              style={{ color: 'var(--p-primary)' }}
            >
              {category.title.trim()}
            </h4>
          )
        )

        const items = category.items ?? []
        for (let i = 0; i < items.length; i += 2) {
          const rowItems = items.slice(i, i + 2)
          blocks.push(
            renderToStaticMarkup(
              <div className={cn('grid grid-cols-2', s.gap, s.mb_sm)}>
                {rowItems.map((item, idx) => (
                  <div key={item.id} className='flex items-baseline gap-4'>
                    <div
                      className='flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold'
                      style={{
                        backgroundColor:
                          'color-mix(in srgb, var(--p-primary) 10%, transparent)',
                        color: 'var(--p-primary)',
                      }}
                    >
                      {i + idx + 1}
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-sm leading-tight font-bold'>
                        {item.task.trim()}
                      </span>
                      {item.description && (
                        <span className='mt-1 text-xs font-normal text-muted-foreground'>
                          {item.description.trim()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          )
        }
      })
    }

    // 3. Deliverables
    if (data.deliverables?.length > 0) {
      blocks.push(
        renderToStaticMarkup(
          <h3
            className={cn(
              'text-xs font-black tracking-widest text-black uppercase',
              s.mb_sm || 'pb-2',
              s.mb_sm,
              s.mt_lg
            )}
          >
            Project Deliverables
          </h3>
        )
      )

      // Group deliverables into rows of 2 for better pagination and grid layout
      for (let i = 0; i < data.deliverables.length; i += 2) {
        const rowItems = data.deliverables.slice(i, i + 2)
        blocks.push(
          renderToStaticMarkup(
            <div className={cn('my-2 grid grid-cols-2', s.gap, s.mb_sm)}>
              {rowItems.map((d) => (
                <div
                  key={d.id}
                  className={cn(
                    'flex items-center gap-4 rounded-lg border border-gray-200/30 bg-gray-50/80',
                    s.p
                  )}
                >
                  <div
                    className='size-2 rounded-full'
                    style={{ backgroundColor: 'var(--p-primary)' }}
                  />
                  <div className='flex flex-col'>
                    <span className='text-sm font-semibold'>
                      {d.item.trim()}
                    </span>
                    <span className='text-xs font-normal tracking-tight text-muted-foreground uppercase'>
                      {d.format.trim()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )
        )
      }
    }

    // 4. Exclusions & Assumptions
    if (data.exclusions?.length > 0 || data.assumptions?.length > 0) {
      blocks.push(
        renderToStaticMarkup(
          <div className={cn('grid grid-cols-2', s.gap, s.mt_lg, s.mb_md)}>
            {/* Exclusions Column */}
            <div className='space-y-4'>
              {data.exclusions?.length > 0 && (
                <>
                  <h3 className='pb-2 text-xs font-black tracking-widest uppercase'>
                    Out-of-Scope
                  </h3>
                  <div className='space-y-3'>
                    {data.exclusions.map((ex, idx) => (
                      <div
                        key={`exclusion-${idx}`}
                        className='flex items-start gap-2 text-xs text-muted-foreground'
                      >
                        <span className='mt-1.5 size-1 shrink-0 rounded-full bg-destructive/40' />
                        <span className='flex-1'>{ex.trim()}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Assumptions Column */}
            <div className='space-y-4'>
              {data.assumptions?.length > 0 && (
                <>
                  <h3 className='pb-2 text-xs font-black tracking-widest uppercase'>
                    Assumptions
                  </h3>
                  <div className='space-y-3'>
                    {data.assumptions.map((as, idx) => (
                      <div
                        key={`assumption-${idx}`}
                        className='flex items-start gap-2 text-xs text-muted-foreground'
                      >
                        <span className='mt-1.5 size-1 shrink-0 rounded-full bg-blue-400/40' />
                        <span className='flex-1'>{as.trim()}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )
      )
    }

    // 5. Acceptance Criteria
    if (data.acceptanceCriteria) {
      blocks.push(
        renderToStaticMarkup(
          <h3
            className={cn(
              'text-xs font-black tracking-widest uppercase',
              s.mb_sm || 'pb-2',
              s.mb_sm,
              s.mt_lg
            )}
          >
            Acceptance Criteria
          </h3>
        )
      )
      blocks.push(data.acceptanceCriteria.trim())
    }

    return blocks.join('\n')
  }, [data, s])

  const themeStyles = useMemo(
    () => ({
      '--p-primary': document.theme.primaryColor,
      '--p-secondary': document.theme.secondaryColor,
      '--p-heading-font': document.theme.headingFont,
      '--p-body-font': document.theme.bodyFont,
    }),
    [document.theme]
  )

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
    sowHtml,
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
            padding: `${PAGE_PADDING_MM}mm`,
            paddingBottom: `${BOTTOM_MARGIN_MM}mm`,
            overflow: 'hidden',
          }}
        >
          <div className='section-content min-h-full w-full'>
            {idx === 0 && (
              <h2
                className='mb-1.5 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-4xl font-extrabold tracking-tight'
                style={{ color: 'var(--p-primary)' }}
              >
                {section.label}
              </h2>
            )}
            <ContentRenderer content={pageHtml} size={spacing} />
          </div>
        </div>
      ))}
    </>
  )
}
