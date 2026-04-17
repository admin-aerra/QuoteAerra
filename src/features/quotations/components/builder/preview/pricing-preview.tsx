import { useBuilderStore } from '../use-builder-store'
import type { ProposalDocument, ProposalSection } from '../types'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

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

  // Group by category
  const categories = Array.from(
    new Set(items.map((item) => item.category || 'General'))
  )
  if (categories.length === 0 && items.length === 0) {
    // Show placeholder if no items
    return (
      <div className='p-[calc(var(--p-spacing)*2.5px)]'>
        <h2
          className='mb-12 border-b pb-8 font-(family-name:--p-heading-font) text-5xl font-black tracking-tight'
          style={{ color: 'var(--p-primary)' }}
        >
          Investment
        </h2>
        <div className='rounded-3xl border-4 border-dashed p-16 text-center font-bold tracking-widest text-muted-foreground uppercase opacity-30'>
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

  // Totals calculation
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
    <div className='p-[calc(var(--p-spacing)*2.5px)]'>
      <h2
        className='mb-12 border-b pb-8 font-(family-name:--p-heading-font) text-5xl font-black tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Investment Breakdown
      </h2>

      <div className='space-y-16'>
        {categories.map((category) => (
          <div key={category} className='space-y-6'>
            <h3 className='px-2 text-xs font-black tracking-[0.3em] text-muted-foreground/50 uppercase'>
              {category}
            </h3>

            <div className='overflow-hidden rounded-3xl border-2 border-muted/20 bg-card/5 shadow-sm'>
              <table className='w-full border-collapse text-left' aria-label={`Pricing table for ${category}`}>
                <thead>
                  <tr className='bg-muted/10'>
                    <th scope='col' className='p-8 text-[10px] font-black tracking-[0.25em] text-muted-foreground/60 uppercase'>
                      Description
                    </th>
                    <th scope='col' className='p-8 text-center text-[10px] font-black tracking-[0.25em] text-muted-foreground/60 uppercase'>
                      Qty
                    </th>
                    <th scope='col' className='p-8 text-right text-[10px] font-black tracking-[0.25em] text-muted-foreground/60 uppercase'>
                      Price
                    </th>
                    <th scope='col' className='p-8 text-right text-[10px] font-black tracking-[0.25em] text-muted-foreground/60 uppercase'>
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
                      <td className='p-8'>
                        <div className='font-(family-name:--p-heading-font) text-xl font-black tracking-tight'>
                          {item.description || 'Untitled Item'}
                        </div>
                        <div className='mt-3 flex gap-2' aria-label='Item tags'>
                          {item.isOptional && (
                            <span className='inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[9px] font-black tracking-widest text-primary uppercase'>
                              Optional
                            </span>
                          )}
                          {item.billingType === 'recurring' && (
                            <span className='inline-flex items-center rounded-full bg-blue-500/10 px-3 py-1 text-[9px] font-black tracking-widest text-blue-600 uppercase'>
                              Recurring
                            </span>
                          )}
                        </div>
                      </td>
                      <td className='p-8 text-center font-mono text-base font-medium'>
                        {item.quantity}
                      </td>
                      <td className='p-8 text-right font-mono text-base font-medium'>
                        ${item.unitPrice.toLocaleString()}
                        {item.billingType === 'recurring' && (
                          <span className='ml-1 text-[10px] opacity-40' aria-label='per month'>
                            /mo
                          </span>
                        )}
                      </td>
                      <td className='p-8 text-right font-mono text-base font-black'>
                        ${(item.quantity * item.unitPrice).toLocaleString()}
                        {item.billingType === 'recurring' && (
                          <span className='ml-1 text-[10px] opacity-40' aria-label='per month'>
                            /mo
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <div className='mt-20 flex flex-col items-end print:break-inside-avoid'>
        <div className='relative w-[440px] space-y-8 overflow-hidden rounded-[32px] border-2 border-white bg-muted/10 p-12 shadow-2xl'>
          <div className='absolute top-0 right-0 -mt-16 -mr-16 size-32 rounded-full bg-primary/5 blur-3xl' aria-hidden='true' />

          <div className='relative space-y-4'>
            <div className='flex justify-between text-[11px] font-black tracking-[0.2em] text-muted-foreground/60 uppercase'>
              <span>Subtotal</span>
              <span className='font-mono text-base font-bold'>
                ${subtotal.toLocaleString()}
              </span>
            </div>

            {discount > 0 && (
              <div className='flex justify-between text-[11px] font-black tracking-[0.2em] text-green-600/80 uppercase'>
                <span>Applied Discount</span>
                <span className='font-mono text-base font-bold'>
                  -${discount.toLocaleString()}
                </span>
              </div>
            )}

            {taxRate > 0 && (
              <div className='flex justify-between text-[11px] font-black tracking-[0.2em] text-muted-foreground/60 uppercase'>
                <span>Tax ({taxRate}%)</span>
                <span className='font-mono text-base font-bold'>
                  +${taxAmount.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <Separator className='h-[1px] bg-white/20' />

          <div className='relative space-y-6'>
            {oneTimeTotal > 0 && (
              <div className='flex items-baseline justify-between'>
                <span className='text-[11px] font-black tracking-[0.25em] uppercase opacity-40'>
                  Due at Signing
                </span>
                <span className='font-mono text-2xl font-black'>
                  ${(oneTimeTotal - discount + taxAmount).toLocaleString()}
                </span>
              </div>
            )}

            {recurringTotal > 0 && (
              <div className='flex items-baseline justify-between'>
                <span className='text-[11px] font-black tracking-[0.25em] uppercase opacity-40'>
                  Monthly Fee
                </span>
                <span className='font-mono text-2xl font-black'>
                  ${recurringTotal.toLocaleString()}
                </span>
              </div>
            )}

            <div className='flex items-baseline justify-between border-t-2 border-white/60 pt-8'>
              <span className='text-xs font-black tracking-[0.3em] uppercase'>
                Final Total
              </span>
              <span
                className='font-mono text-5xl font-black tracking-tighter'
                style={{ color: 'var(--p-primary)' }}
              >
                ${total.toLocaleString()}
              </span>
            </div>
          </div>

          {optionalTotal > 0 && (
            <div className='relative mt-6 border-t border-dashed border-muted-foreground/10 pt-6'>
              <div className='flex justify-between text-[10px] font-black tracking-[0.2em] text-muted-foreground/30 uppercase italic'>
                <span>Potential Add-ons</span>
                <span className='font-mono font-bold'>
                  + ${optionalTotal.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>

        <p className='mt-10 max-w-xs text-right text-[10px] leading-relaxed tracking-[0.3em] text-muted-foreground uppercase opacity-40'>
          All prices in {document?.currency || 'USD'}. Quote valid for 30
          calendar days.
        </p>
      </div>
    </div>
  )
}
