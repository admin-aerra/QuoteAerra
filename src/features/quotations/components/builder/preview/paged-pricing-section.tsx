import { useEffect, useMemo } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { getCurrencySymbol } from '@/lib/currency'
import { cn } from '@/lib/utils'
import {
  calculatePaymentSchedule,
  calculatePricingSummary,
} from '../../../lib/calculations'
import {
  BILLING_TYPE_LABELS,
  type ProposalDocument,
  type ProposalSection,
} from '../types'
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BOTTOM_MARGIN_MM,
  FIRST_PAGE_HEADER_HEIGHT_PX,
  PAGE_PADDING_MM,
} from './constants'
import { ContentRenderer } from './content-renderer'
import { usePagedContent } from './use-paged-content'

interface PagedPricingSectionProps {
  section: ProposalSection<'pricing'>
  document: ProposalDocument
  maxHeightPx: number
  onPageCountChange?: (count: number) => void
  registerPageRef: (pageNumber: number, el: HTMLDivElement | null) => void
  startPageNumber: number
}

export function PagedPricingSection({
  section,
  document,
  maxHeightPx,
  onPageCountChange,
  registerPageRef,
  startPageNumber,
}: PagedPricingSectionProps) {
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
      p: spacing === 'compact' ? 'p-3' : spacing === 'spacious' ? 'p-8' : 'p-6',
    }),
    [spacing]
  )

  const summary = useMemo(
    () =>
      calculatePricingSummary({
        items: data.items,
        discountType: data.discountType,
        discountValue: data.discountValue,
        documentTaxRate: document.tax_rate,
      }),
    [data, document.tax_rate]
  )

  const currencySymbol = useMemo(() => {
    return getCurrencySymbol(document.currency || 'USD')
  }, [document.currency])

  const billing = data.billing
  const schedule = useMemo(
    () =>
      calculatePaymentSchedule(billing?.milestones || [], summary.grandTotal),
    [billing?.milestones, summary.grandTotal]
  )

  const pricingHtml = useMemo(() => {
    const blocks: string[] = []

    const categories = Array.from(
      new Set(data.items.map((item) => item.category || 'General'))
    )

    categories.forEach((category) => {
      const catItems = data.items.filter(
        (item) => (item.category || 'General') === category
      )
      if (catItems.length === 0) return

      const catTotal = catItems.reduce((sum, item) => sum + item.unitPrice, 0)

      blocks.push(
        renderToStaticMarkup(
          <div className={cn('flex flex-col', s.mb_lg)}>
            <div className='mb-4 flex items-center gap-3'>
              <h3 className='font-(family-name:--p-heading-font) text-sm font-black tracking-widest text-black uppercase'>
                {category}
              </h3>
            </div>
            <div className='overflow-hidden rounded-2xl'>
              <table className='m-0! w-full border-collapse'>
                <thead className='border-none! bg-black'>
                  <tr className='border-none! bg-black'>
                    <th className='max-w-74 min-w-74 px-4 py-3 text-left text-[9px] font-black tracking-widest text-white uppercase'>
                      Description
                    </th>
                    <th className='max-w-22 min-w-12 px-4 py-3 text-left text-[9px] font-black tracking-widest text-white uppercase'>
                      Billing Type
                    </th>
                    <th className='max-w-22 min-w-12 px-4 py-3 text-right text-[9px] font-black tracking-widest text-white uppercase'>
                      Price
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {catItems.map((item, idx) => (
                    <tr
                      key={idx}
                      className={cn(
                        'border-b border-card-foreground/10 last:border-b-0',
                        item.isOptional && 'bg-muted/5 opacity-70'
                      )}
                    >
                      <td className='max-w-74 min-w-74 px-4 py-3'>
                        <div className='font-(family-name:--p-heading-font) text-base font-normal tracking-tight text-foreground'>
                          {item.description || 'Untitled Item'}
                        </div>
                      </td>
                      <td className='max-w-22 min-w-12 px-4 py-3'>
                        <div className='flex flex-wrap gap-1.5'>
                          {item.isOptional && (
                            <span className='inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[9px] font-black tracking-widest text-primary uppercase'>
                              <svg
                                className='h-3 w-3'
                                fill='none'
                                stroke='currentColor'
                                strokeWidth={2}
                                viewBox='0 0 24 24'
                              >
                                <path
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  d='M5 13l4 4L19 7'
                                />
                              </svg>
                              Optional
                            </span>
                          )}
                          {item.billingType === 'milestone' && (
                            <span className='inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2.5 py-0.5 text-[9px] font-black tracking-widest text-orange-600 uppercase'>
                              <svg
                                className='h-3 w-3'
                                fill='none'
                                stroke='currentColor'
                                strokeWidth={2}
                                viewBox='0 0 24 24'
                              >
                                <path
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  d='M13 10V3L4 14h7v7l9-11h-7z'
                                />
                              </svg>
                              Milestone
                            </span>
                          )}
                          {item.billingType === 'monthly' && (
                            <span className='inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[9px] font-black tracking-widest text-blue-600 uppercase'>
                              <svg
                                className='h-3 w-3'
                                fill='none'
                                stroke='currentColor'
                                strokeWidth={2}
                                viewBox='0 0 24 24'
                              >
                                <path
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
                                />
                              </svg>
                              Monthly
                            </span>
                          )}
                          {item.billingType === 'quarterly' && (
                            <span className='inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[9px] font-black tracking-widest text-purple-600 uppercase'>
                              <svg
                                className='h-3 w-3'
                                fill='none'
                                stroke='currentColor'
                                strokeWidth={2}
                                viewBox='0 0 24 24'
                              >
                                <path
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
                                />
                              </svg>
                              Quarterly
                            </span>
                          )}
                          {item.billingType === 'annual' && (
                            <span className='inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[9px] font-black tracking-widest text-indigo-600 uppercase'>
                              <svg
                                className='h-3 w-3'
                                fill='none'
                                stroke='currentColor'
                                strokeWidth={2}
                                viewBox='0 0 24 24'
                              >
                                <path
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
                                />
                              </svg>
                              Annual
                            </span>
                          )}
                          {item.billingType === 'one-time' && (
                            <span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9px] font-black tracking-widest text-emerald-600 uppercase'>
                              <svg
                                className='h-3 w-3'
                                fill='none'
                                stroke='currentColor'
                                strokeWidth={2}
                                viewBox='0 0 24 24'
                              >
                                <path
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                                />
                              </svg>
                              One-time
                            </span>
                          )}
                        </div>
                      </td>
                      <td className='max-w-22 min-w-12 px-4 py-3 text-right'>
                        <div
                          className='font-mono text-base font-bold'
                          style={{ color: 'var(--p-primary)' }}
                        >
                          {currencySymbol}
                          {item.unitPrice.toLocaleString()}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {/* Category Total Row */}
                  <tr className='border-t border-card-foreground/30 bg-card-foreground/2'>
                    <td className='px-4 py-3'>
                      <div className='font-(family-name:--p-heading-font) text-base font-black tracking-widest text-black uppercase'>
                        {category} Total
                      </div>
                    </td>
                    <td className='px-4 py-3'></td>
                    <td className='px-4 py-3 text-right'>
                      <div
                        className='font-mono text-base font-black tracking-widest text-black'
                        style={{ color: 'var(--p-primary)' }}
                      >
                        {currencySymbol}
                        {catTotal.toLocaleString()}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )
      )
    })

    // Financial Summary Block
    blocks.push(
      renderToStaticMarkup(
        <div
          className={cn('flex flex-col items-end', s.mt_lg, s.mb_lg)}
          style={{ height: '100%' }}
        >
          <div className='relative w-full overflow-hidden rounded-2xl'>
            <div className='space-y-5 p-6'>
              {/* Total Section */}
              <div className='flex w-full flex-col items-end justify-end'>
                <span className='text-xs font-bold text-primary uppercase opacity-60'>
                  Project Total
                </span>
                <div className='mt-1 flex items-baseline gap-1'>
                  <span className='text-lg font-bold text-primary opacity-50'>
                    {currencySymbol}
                  </span>
                  <span
                    className='font-mono text-3xl font-black tracking-tighter'
                    style={{ color: 'var(--p-primary)' }}
                  >
                    {summary.grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Breakdown Rows */}
              <div className='flex w-full flex-col items-end justify-end space-y-2.5'>
                <div className='flex w-[200px] items-center justify-between text-[8px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'>
                  <span className='text-xs font-bold text-primary uppercase opacity-60'>
                    Subtotal
                  </span>
                  <span className='font-mono text-xs font-bold text-primary uppercase opacity-60'>
                    {currencySymbol}
                    {summary.subtotal.toLocaleString()}
                  </span>
                </div>

                {summary.discountAmount > 0 && (
                  <div className='flex w-[200px] items-center justify-between text-[8px] font-bold tracking-[0.2em] text-green-600/80 uppercase'>
                    <span className='text-xs font-bold text-primary uppercase opacity-60'>
                      Discount
                    </span>
                    <span className='font-mono text-xs font-bold text-primary uppercase opacity-60'>
                      -{currencySymbol}
                      {summary.discountAmount.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className='flex w-[200px] items-center justify-between text-[8px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'>
                  <span className='text-xs font-bold text-primary uppercase opacity-60'>
                    Tax ({document.tax_rate}%)
                  </span>
                  <span className='font-mono text-xs font-bold text-primary uppercase opacity-60'>
                    +{currencySymbol}
                    {summary.taxAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Recurring/Optional Totals */}
              {(summary.monthlyTotal > 0 ||
                summary.milestoneTotal > 0 ||
                summary.optionalTotal > 0) && (
                <div className='space-y-3 border-t border-primary/10 pt-4'>
                  {summary.monthlyTotal > 0 && (
                    <div className='flex items-center justify-between text-black'>
                      <span className='text-xs font-bold uppercase'>
                        Monthly Recurring
                      </span>
                      <span className='font-mono text-xs font-bold text-primary'>
                        {currencySymbol}
                        {summary.monthlyTotal.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {summary.milestoneTotal > 0 && (
                    <div className='flex items-center justify-between text-black'>
                      <span className='text-xs font-bold uppercase'>
                        Milestone Based
                      </span>
                      <span className='font-mono text-xs font-bold text-primary'>
                        {currencySymbol}
                        {summary.milestoneTotal.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {summary.optionalTotal > 0 && (
                    <div className='flex items-center justify-between text-black'>
                      <span className='text-xs font-bold uppercase italic'>
                        Optional Add-ons
                      </span>
                      <span className='font-mono text-xs font-bold text-primary'>
                        +{currencySymbol}
                        {summary.optionalTotal.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className='border-t border-primary/5 bg-black px-6 py-2'>
              <p className='text-center font-(family-name:--p-heading-font) text-[7px] font-bold tracking-[0.2em] text-white uppercase'>
                Valid for 30 days in {document.currency} • Subject to Terms
              </p>
            </div>
          </div>
        </div>
      )
    )

    // BILLING block (payment schedule)
    if (billing?.enabled !== false) {
      const billingLabel =
        BILLING_TYPE_LABELS[billing?.type || 'one-time'] || 'One-Time Project'

      blocks.push(
        renderToStaticMarkup(
          <div className={cn('flex flex-col', s.mt_lg, s.mb_lg)}>
            <h3 className='mb-4 font-(family-name:--p-heading-font) text-sm font-black tracking-widest text-black uppercase'>
              Billing
            </h3>

            <p className='mb-4 text-sm text-foreground'>
              <span className='font-bold'>Billing Type:</span> {billingLabel}
            </p>

            <div className='mb-4 flex items-center gap-3'>
              <h4 className='font-(family-name:--p-heading-font) text-xs font-black tracking-widest text-muted-foreground uppercase'>
                Payment Schedule
              </h4>
            </div>

            <div className='overflow-hidden rounded-2xl'>
              <table className='m-0! w-full border-collapse'>
                <thead className='border-none! bg-black'>
                  <tr className='border-none! bg-black'>
                    <th className='px-4 py-3 text-left text-[9px] font-black tracking-widest text-white uppercase'>
                      Milestone
                    </th>
                    <th className='max-w-24 min-w-18 px-4 py-3 text-right text-[9px] font-black tracking-widest text-white uppercase'>
                      Percentage
                    </th>
                    <th className='max-w-28 min-w-22 px-4 py-3 text-right text-[9px] font-black tracking-widest text-white uppercase'>
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.rows.map((row, idx) => (
                    <tr
                      key={row.id || idx}
                      className='border-b border-card-foreground/10'
                    >
                      <td className='px-4 py-3'>
                        <div className='font-(family-name:--p-heading-font) text-base font-normal tracking-tight text-foreground'>
                          {row.label || 'Untitled Milestone'}
                        </div>
                      </td>
                      <td className='px-4 py-3 text-right'>
                        <div className='font-mono text-base font-bold text-foreground'>
                          {row.percentage}%
                        </div>
                      </td>
                      <td className='px-4 py-3 text-right'>
                        <div
                          className='font-mono text-base font-bold'
                          style={{ color: 'var(--p-primary)' }}
                        >
                          {currencySymbol}
                          {row.amount.toLocaleString()}
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr className='border-t border-card-foreground/30 bg-card-foreground/2'>
                    <td className='px-4 py-3'>
                      <div className='font-(family-name:--p-heading-font) text-base font-black tracking-widest text-black uppercase'>
                        Total
                      </div>
                    </td>
                    <td className='px-4 py-3 text-right'>
                      <div className='font-mono text-base font-black text-black'>
                        {schedule.totalPercentage}%
                      </div>
                    </td>
                    <td className='px-4 py-3 text-right'>
                      <div
                        className='font-mono text-base font-black tracking-widest text-black'
                        style={{ color: 'var(--p-primary)' }}
                      >
                        {currencySymbol}
                        {schedule.totalAmount.toLocaleString()}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {billing?.note && (
              <p className='mt-4 text-sm text-muted-foreground italic'>
                {billing.note}
              </p>
            )}
          </div>
        )
      )
    }

    return blocks.join('\n')
  }, [data, document, summary, schedule, billing, s, currencySymbol])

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
    pricingHtml,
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
