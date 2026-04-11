import { useMemo } from 'react'
import { ArrowLeft } from 'lucide-react'
import type { Template } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface TemplatePreviewProps {
  template: Template
  onBack: () => void
}

export function TemplatePreview({ template, onBack }: TemplatePreviewProps) {
  const today = useMemo(() => new Date(), [])
  const dueDate = useMemo(() => {
    const d = new Date(today)
    d.setDate(d.getDate() + 30)
    return d
  }, [today])
  return (
    <div className='flex flex-1 flex-col'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <Button variant='ghost' size='icon' onClick={onBack}>
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <div>
          <div className='flex items-center gap-2'>
            <h2 className='text-2xl font-bold tracking-tight'>
              {template.name}
            </h2>
            <Badge
              variant={template.type === 'quotation' ? 'default' : 'secondary'}
            >
              {template.type}
            </Badge>
          </div>
          <p className='text-sm text-muted-foreground'>
            {template.description}
          </p>
        </div>
      </div>

      <Separator className='my-6' />

      {/* Template Preview Mockup */}
      <div className='flex flex-1 items-center justify-center'>
        <div className='w-full max-w-2xl rounded-lg border bg-white p-8 shadow-sm'>
          {/* Document Header */}
          <div className='mb-8 flex items-start justify-between'>
            <div>
              <h1 className='text-2xl font-bold'>
                {template.type === 'quotation' ? 'Quotation' : 'Invoice'}
              </h1>
              <p className='text-sm text-muted-foreground'>
                {template.type === 'quotation'
                  ? 'QT-2026-0001'
                  : 'INV-2026-0001'}
              </p>
            </div>
            <div className='text-right'>
              <p className='text-sm font-medium'>Your Company Name</p>
              <p className='text-xs text-muted-foreground'>
                123 Business Street
              </p>
              <p className='text-xs text-muted-foreground'>
                contact@company.com
              </p>
            </div>
          </div>

          <Separator className='mb-6' />

          {/* Bill To Section */}
          <div className='mb-6 grid grid-cols-1 gap-6 md:grid-cols-2'>
            <div>
              <p className='mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase'>
                Bill To
              </p>
              <p className='font-medium'>John Doe</p>
              <p className='text-sm text-muted-foreground'>john@example.com</p>
            </div>
            <div>
              <p className='mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase'>
                Details
              </p>
              <p className='text-sm'>Date: {today.toLocaleDateString()}</p>
              <p className='text-sm'>Due: {dueDate.toLocaleDateString()}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className='mb-6 rounded-md border'>
            <div className='grid grid-cols-5 gap-2 border-b bg-muted/30 px-4 py-2 text-xs font-semibold'>
              <span>Description</span>
              <span className='text-center'>Qty</span>
              <span className='text-center'>Price</span>
              <span className='text-center'>Tax</span>
              <span className='text-right'>Amount</span>
            </div>
            {[
              { desc: 'Web Design Service', qty: 1, price: 2500, tax: 10 },
              { desc: 'Hosting (Annual)', qty: 1, price: 120, tax: 10 },
            ].map((item, i) => (
              <div key={i} className='grid grid-cols-5 gap-2 px-4 py-2 text-sm'>
                <span className='font-medium'>{item.desc}</span>
                <span className='text-center'>{item.qty}</span>
                <span className='text-center'>${item.price.toFixed(2)}</span>
                <span className='text-center'>{item.tax}%</span>
                <span className='text-right font-medium'>
                  ${(item.qty * item.price).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className='flex justify-end'>
            <div className='w-48 space-y-1 text-sm'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Subtotal</span>
                <span>$2,620.00</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Tax (10%)</span>
                <span>$262.00</span>
              </div>
              <div className='flex justify-between border-t pt-1 font-semibold'>
                <span>Total</span>
                <span>$2,882.00</span>
              </div>
            </div>
          </div>

          {/* Template Style Indicator */}
          <div className='mt-8 rounded-md border p-3'>
            <p className='text-center text-sm font-medium'>
              Template Style:{' '}
              <span className='capitalize'>{template.name.toLowerCase()}</span>
            </p>
            <p className='mt-1 text-center text-xs text-muted-foreground'>
              {template.type === 'quotation' ? 'Quotation' : 'Invoice'} preview
              mockup
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
