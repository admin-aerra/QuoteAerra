import { useEffect, useMemo } from 'react'
import { CheckCircle2, Info, Calendar } from 'lucide-react'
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

interface PagedTimelineSectionProps {
  section: ProposalSection<'timeline'>
  document: ProposalDocument
  maxHeightPx: number
  onPageCountChange?: (count: number) => void
  registerPageRef: (pageNumber: number, el: HTMLDivElement | null) => void
  startPageNumber: number
}

export function PagedTimelineSection({
  section,
  document,
  maxHeightPx,
  onPageCountChange,
  registerPageRef,
  startPageNumber,
}: PagedTimelineSectionProps) {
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

  const timelineHtml = useMemo(() => {
    const blocks: string[] = []

    // Helper to calculate duration from dates
    const calcDuration = (
      startDate: string,
      endDate: string
    ): string | null => {
      if (!startDate || !endDate) return null
      const start = new Date(startDate)
      const end = new Date(endDate)
      const diffTime = Math.abs(end.getTime() - start.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      const weeks = Math.floor(diffDays / 7)
      const days = diffDays % 7
      if (weeks === 0) return `${days}d`
      if (days === 0) return `${weeks}w`
      return `${weeks}w ${days}d`
    }

    // Helper to get phase duration from milestones
    const getPhaseDuration = (
      phase: (typeof data.phases)[number]
    ): string | null => {
      const milestones = phase.milestones || []
      if (milestones.length === 0) return null
      let earliestStart: string | null = null
      let latestEnd: string | null = null
      for (const ms of milestones) {
        if (ms.startDate && (!earliestStart || ms.startDate < earliestStart)) {
          earliestStart = ms.startDate
        }
        if (ms.endDate && (!latestEnd || ms.endDate > latestEnd)) {
          latestEnd = ms.endDate
        }
      }
      if (!earliestStart || !latestEnd) return null
      return calcDuration(earliestStart, latestEnd)
    }

    if (!data.phases || data.phases.length === 0) {
      blocks.push(
        renderToStaticMarkup(
          <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-12 text-muted-foreground italic'>
            <Calendar className='mb-2 size-8 opacity-20' />
            <p>No timeline phases configured yet.</p>
          </div>
        )
      )
      return blocks.join('\n')
    }

    // 1. Gantt-lite Summary
    if (data.config?.showGanttSummary) {
      blocks.push(
        renderToStaticMarkup(
          <div className={cn('flex flex-col', s.mb_lg)}>
            <h3 className='border-b border-muted/20 text-xs font-black tracking-widest text-black uppercase'>
              Project Overview
            </h3>
            <div className='rounded-xl border bg-secondary/5 p-6'>
              <div className='flex flex-col gap-3'>
                {data.phases.map((phase, idx) => (
                  <div key={phase.id} className='flex items-center gap-4'>
                    <div className='w-32 shrink-0'>
                      <span className='block truncate text-xs font-bold'>
                        {phase.title}
                      </span>
                    </div>
                    <div className='relative h-6 grow overflow-hidden rounded-full bg-secondary/20'>
                      <div
                        className='absolute inset-y-0 left-0 rounded-full'
                        style={{
                          backgroundColor: 'var(--p-primary)',
                          width: `${Math.max(15, (1 / data.phases.length) * (idx + 1) * 100)}%`,
                          opacity: 0.6 + (idx / data.phases.length) * 0.4,
                        }}
                      />
                      <div className='absolute inset-0 flex items-center justify-end px-3'>
                        <span className='text-[9px] font-black text-foreground/60 uppercase'>
                          {getPhaseDuration(phase) || ''}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      )
    }

    // 2. Detailed Timeline Phases
    data.phases.forEach((phase, phaseIdx) => {
      // Phase Header Block
      blocks.push(
        renderToStaticMarkup(
          <div
            className={cn(
              'relative pl-10',
              !phase.milestones?.length && phaseIdx !== data.phases.length - 1
                ? s.mb_lg
                : 'mb-4'
            )}
          >
            {/* The Vertical Wire */}
            <div className='absolute top-2 bottom-0 left-[11px] w-0.5 bg-muted/30' />

            {/* Phase Node */}
            <div
              className='absolute top-0 left-0 z-10 flex size-6 items-center justify-center rounded-full border-4 border-background'
              style={{ backgroundColor: 'var(--p-primary)' }}
            >
              <span className='text-[10px] font-bold text-white'>
                {phaseIdx + 1}
              </span>
            </div>

            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-3'>
                <h3 className='font-(family-name:--p-heading-font) text-xl font-bold tracking-tight'>
                  {phase.title}
                </h3>
                <div className='rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-secondary-foreground uppercase'>
                  {(() => {
                    if (!phase.startDate || !phase.endDate) return ''
                    const start = new Date(phase.startDate)
                    const end = new Date(phase.endDate)
                    const diffTime = Math.abs(end.getTime() - start.getTime())
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                    const weeks = Math.floor(diffDays / 7)
                    const days = diffDays % 7
                    if (weeks === 0) return `${days}d`
                    if (days === 0) return `${weeks}w`
                    return `${weeks}w ${days}d`
                  })()}
                </div>
              </div>
              {phase.description && (
                <p className='font-(family-name:--p-body-font) text-sm leading-relaxed text-muted-foreground'>
                  {phase.description}
                </p>
              )}
            </div>
          </div>
        )
      )

      // Milestones in rows of 2
      if (phase.milestones && phase.milestones.length > 0) {
        for (let i = 0; i < phase.milestones.length; i += 2) {
          const rowItems = phase.milestones.slice(i, i + 2)
          const isLastRow = i + 2 >= phase.milestones.length
          const isLastPhase = phaseIdx === data.phases.length - 1

          blocks.push(
            renderToStaticMarkup(
              <div
                className={cn(
                  'relative pl-10',
                  isLastRow && !isLastPhase ? s.mb_lg : s.mb_md
                )}
              >
                {/* The Vertical Wire */}
                <div
                  className={cn(
                    'absolute top-0 left-[11px] w-0.5 bg-muted/30',
                    isLastRow ? 'bottom-0' : '-bottom-8'
                  )}
                />

                <div className='grid grid-cols-2 gap-4'>
                  {rowItems.map((ms) => (
                    <div
                      key={ms.id}
                      className='flex flex-col gap-2 rounded-xl border border-secondary/30 bg-secondary/5 p-4'
                    >
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex items-center gap-2'>
                          <CheckCircle2
                            className='size-4 text-primary'
                            style={{ color: 'var(--p-primary)' }}
                          />
                          <span className='text-sm font-bold tracking-tight'>
                            {ms.title}
                          </span>
                        </div>
                        {calcDuration(ms.startDate, ms.endDate) && (
                          <div className='rounded border border-muted-foreground/20 px-1.5 py-0.5 text-[9px] font-black text-muted-foreground uppercase'>
                            {calcDuration(ms.startDate, ms.endDate)}
                          </div>
                        )}
                      </div>
                      {ms.description && (
                        <p className='text-xs leading-relaxed text-muted-foreground'>
                          {ms.description}
                        </p>
                      )}
                      {ms.deliverables && ms.deliverables.length > 0 && (
                        <div className='flex flex-wrap gap-1.5 pt-1'>
                          {ms.deliverables.map((del, i) => (
                            <span
                              key={i}
                              className='rounded border bg-background px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground uppercase'
                            >
                              {del}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          )
        }
      }
    })

    // 3. Client Obligations & Assumptions
    if (data.clientObligations?.length > 0 || data.assumptions?.length > 0) {
      blocks.push(
        renderToStaticMarkup(
          <div className={cn('grid grid-cols-2 gap-8', s.mt_lg)}>
            {data.clientObligations?.length > 0 && (
              <div className='flex flex-col gap-4'>
                <h3 className='border-b border-muted/20 text-xs font-black tracking-widest text-black uppercase'>
                  Client Roles
                </h3>
                <div className='flex flex-col gap-3'>
                  {data.clientObligations.map((ob) => (
                    <div
                      key={ob.id}
                      className='flex gap-3 rounded-lg border border-blue-500/10 bg-blue-500/5 p-3'
                    >
                      <Info className='mt-0.5 size-4 shrink-0 text-blue-500' />
                      <div className='flex flex-col gap-1'>
                        <div className='flex items-center justify-between gap-2'>
                          <span className='text-sm font-bold'>{ob.task}</span>
                          <span className='rounded bg-blue-500/10 px-1.5 text-[10px] font-black text-blue-600'>
                            {ob.deadline}
                          </span>
                        </div>
                        {ob.impactOfDelay && (
                          <p className='text-[11px] leading-tight text-muted-foreground italic'>
                            Impact: {ob.impactOfDelay}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.assumptions?.length > 0 && (
              <div className='flex flex-col gap-4'>
                <h3 className='border-b border-muted/20 text-xs font-black tracking-widest text-black uppercase'>
                  Timeline Assumptions
                </h3>
                <ul className='m-0 flex list-none flex-col gap-2 p-0'>
                  {data.assumptions.map((as, i) => (
                    <li
                      key={i}
                      className='flex gap-2 text-sm leading-relaxed text-muted-foreground'
                    >
                      <span
                        className='font-bold text-primary'
                        style={{ color: 'var(--p-primary)' }}
                      >
                        •
                      </span>
                      {as}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      )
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
    timelineHtml,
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
                className='border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-4xl font-extrabold tracking-tight'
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
