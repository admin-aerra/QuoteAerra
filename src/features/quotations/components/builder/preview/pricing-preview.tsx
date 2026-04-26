import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import type { ProposalDocument, ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

export function PricingPreview({ section }: { section: ProposalSection }) {
  const { document } = useBuilderStore()
  const data = section.data as {
    items: Array<{
      description: string
      quantity: number
      unitPrice: number
      isOptional: boolean
      category: string
      billingType: 'one-time' | 'recurring'
    }>
    discountType: 'percentage' | 'fixed'
    discountValue: number
  }

  const items = data.items.length > 0 ? data.items : []

  const categories = Array.from(
    new Set(items.map((item) => item.category || 'General'))
  )

  if (categories.length === 0 && items.length === 0) {
    return (
      <div className='break-inside-avoid-page'>
        <h2
          className='mb-4 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
          style={{ color: 'var(--p-primary)' }}
        >
          Investment Breakdown
        </h2>
        <div className='rounded-xl border-2 border-dashed p-8 text-center font-bold tracking-widest text-muted-foreground uppercase opacity-30'>
          No pricing items added yet.
        </div>
      </div>
    )
  }

  const itemsByCategory = categories.reduce(
    (acc, cat) => {
      acc[cat] = items.filter((item) => (item.category || 'General') === cat)
      return acc
    },
    {} as Record<string, typeof items>
  )

  const requiredItems = items.filter((item) => !item.isOptional)
  const optionalItems = items.filter((item) => item.isOptional)

  const calculateSubtotal = (itemsList: typeof items) => {
    return itemsList.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    )
  }

  const subtotal = calculateSubtotal(requiredItems)
  const optionalTotal = calculateSubtotal(optionalItems)

  const discount =
    data.discountType === 'percentage'
      ? (subtotal * data.discountValue) / 100
      : data.discountValue

  const taxRate = (document as ProposalDocument)?.tax_rate || 0
  const taxAmount = ((subtotal - discount) * taxRate) / 100
  const total = subtotal - discount + taxAmount

  const oneTimeTotal = requiredItems
    .filter((i) => i.billingType !== 'recurring')
    .reduce((sum, i) => sum + i.quantity * i.unitPrice, 0)

  const recurringTotal = requiredItems
    .filter((i) => i.billingType === 'recurring')
    .reduce((sum, i) => sum + i.quantity * i.unitPrice, 0)

  return (
    <div className='break-inside-avoid-page'>
      <h2
        className='mb-4 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Investment Breakdown
      </h2>

      <div className='space-y-6'>
        {categories.map((category) => (
          <div key={category} className='space-y-2'>
            <h3 className='px-2 text-xs font-bold tracking-[0.3em] text-muted-foreground/50 uppercase'>
              {category}
            </h3>

            <div className='overflow-hidden rounded-lg border border-muted/20 bg-card/5'>
              <table
                className='w-full border-collapse text-left'
                aria-label={`Pricing table for ${category}`}
              >
                <thead>
                  <tr className='bg-muted/5'>
                    <th
                      scope='col'
                      className='p-3 text-[10px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'
                    >
                      Description
                    </th>
                    <th
                      scope='col'
                      className='p-3 text-center text-[10px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'
                    >
                      Qty
                    </th>
                    <th
                      scope='col'
                      className='p-3 text-right text-[10px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'
                    >
                      Price
                    </th>
                    <th
                      scope='col'
                      className='p-3 text-right text-[10px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'
                    >
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-muted/10'>
                  {itemsByCategory[category].map((item, index) => (
                    <tr
                      key={index}
                      className={cn(
                        'transition-colors',
                        item.isOptional && 'bg-muted/5 opacity-70'
                      )}
                    >
                      <td className='p-3'>
                        <div className='font-(family-name:--p-heading-font) text-sm font-bold tracking-tight'>
                          {item.description || 'Untitled Item'}
                        </div>
                        <div className='mt-1 flex gap-2' aria-label='Item tags'>
                          {item.isOptional && (
                            <span className='inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold tracking-wider text-primary uppercase'>
                              Optional
                            </span>
                          )}
                          {item.billingType === 'recurring' && (
                            <span className='inline-flex items-center rounded-full bg-blue-500/10 px-2 py-0.5 text-[9px] font-bold tracking-wider text-blue-600 uppercase'>
                              Recurring
                            </span>
                          )}
                        </div>
                      </td>
                      <td className='p-3 text-center font-mono text-xs font-medium'>
                        {item.quantity}
                      </td>
                      <td className='p-3 text-right font-mono text-xs font-medium'>
                        ${item.unitPrice.toLocaleString()}
                        {item.billingType === 'recurring' && (
                          <span
                            className='ml-1 text-[10px] opacity-40'
                            aria-label='per month'
                          >
                            /mo
                          </span>
                        )}
                      </td>
                      <td className='p-3 text-right font-mono text-xs font-bold'>
                        ${(item.quantity * item.unitPrice).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <div className='mt-6 flex flex-col items-end print:break-inside-avoid'>
        <div className='relative w-[280px] space-y-3 overflow-hidden rounded-xl border border-muted/20 bg-muted/5 p-5'>
          <div className='space-y-2'>
            <div className='flex justify-between text-[10px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'>
              <span>Subtotal</span>
              <span className='font-mono text-xs font-bold'>
                ${subtotal.toLocaleString()}
              </span>
            </div>

            {discount > 0 && (
              <div className='flex justify-between text-[10px] font-bold tracking-[0.2em] text-green-600/80 uppercase'>
                <span>Discount</span>
                <span className='font-mono text-xs font-bold'>
                  -${discount.toLocaleString()}
                </span>
              </div>
            )}

            {taxRate > 0 && (
              <div className='flex justify-between text-[10px] font-bold tracking-[0.2em] text-muted-foreground/60 uppercase'>
                <span>Tax ({taxRate}%)</span>
                <span className='font-mono text-xs font-bold'>
                  +${taxAmount.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <Separator className='h-px bg-muted/20' />

          <div className='space-y-2'>
            {oneTimeTotal > 0 && (
              <div className='flex items-baseline justify-between'>
                <span className='text-[10px] font-bold tracking-[0.2em] uppercase opacity-40'>
                  Due at Signing
                </span>
                <span className='font-mono text-sm font-bold'>
                  ${(oneTimeTotal - discount + taxAmount).toLocaleString()}
                </span>
              </div>
            )}

            {recurringTotal > 0 && (
              <div className='flex items-baseline justify-between'>
                <span className='text-[10px] font-bold tracking-[0.2em] uppercase opacity-40'>
                  Monthly Fee
                </span>
                <span className='font-mono text-sm font-bold'>
                  ${recurringTotal.toLocaleString()}
                </span>
              </div>
            )}

            <div className='flex items-baseline justify-between border-t-2 border-foreground pt-2'>
              <span className='text-xs font-bold tracking-[0.25em] uppercase'>
                Total
              </span>
              <span
                className='font-mono text-xl font-bold tracking-tight'
                style={{ color: 'var(--p-primary)' }}
              >
                ${total.toLocaleString()}
              </span>
            </div>
          </div>

          {optionalTotal > 0 && (
            <div className='border-t border-dashed border-muted-foreground/20 pt-2'>
              <div className='flex justify-between text-[10px] font-bold tracking-[0.15em] text-muted-foreground/40 uppercase italic'>
                <span>Add-ons Available</span>
                <span className='font-mono font-bold'>
                  + ${optionalTotal.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>

        <p className='mt-3 max-w-xs text-right text-[9px] leading-relaxed tracking-[0.25em] text-muted-foreground uppercase opacity-50'>
          All prices in {document?.currency || 'USD'}. Quote valid for 30 days.
        </p>
      </div>
    </div>
  )
}
