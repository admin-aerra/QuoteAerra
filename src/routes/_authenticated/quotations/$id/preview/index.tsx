/* eslint-disable react-refresh/only-export-components */
import { format, isPast } from 'date-fns'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowLeft, Printer, Download } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { downloadInvoicePDF } from '@/lib/pdf/invoice-pdf'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useQuotation } from '@/features/quotations/hooks/use-quotations'

function QuotationPreview({ id }: { id: string }) {
  const { data: quotation, isLoading } = useQuotation(id)

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Skeleton className='h-96 w-full max-w-3xl' />
      </div>
    )
  }

  if (!quotation) {
    throw notFound()
  }

  const isExpired = isPast(new Date(quotation.valid_until))

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPdf = () => {
    downloadInvoicePDF(quotation)
  }

  return (
    <div className='min-h-screen bg-muted/30'>
      {/* Toolbar — hidden when printing */}
      <div className='sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 print:hidden'>
        <div className='mx-auto flex max-w-5xl items-center justify-between px-4 py-3'>
          <div className='flex items-center gap-4'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => (window.location.href = `/quotations/${id}`)}
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div>
              <h3 className='font-semibold'>{quotation.number}</h3>
              <div className='flex items-center gap-2'>
                <StatusBadge status={quotation.status} />
                {isExpired && <Badge variant='destructive'>Expired</Badge>}
              </div>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Button variant='outline' onClick={handlePrint}>
              <Printer className='me-1 h-4 w-4' />
              Print
            </Button>
            <Button onClick={handleDownloadPdf}>
              <Download className='me-1 h-4 w-4' />
              Download PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Document */}
      <div className='mx-auto max-w-5xl p-8 print:max-w-none print:p-0'>
        <div className='rounded-xl bg-white p-8 shadow-sm print:rounded-none print:p-0 print:shadow-none'>
          <div className='mb-8 flex items-start justify-between'>
            <div>
              <h1 className='text-3xl font-bold tracking-tight'>Quotation</h1>
              <p className='mt-1 text-lg text-muted-foreground'>
                {quotation.number}
              </p>
            </div>
            <div className='text-right'>
              <p className='text-sm font-medium'>Your Company Name</p>
              <p className='text-sm text-muted-foreground'>
                123 Business Street
              </p>
              <p className='text-sm text-muted-foreground'>
                contact@company.com
              </p>
            </div>
          </div>
          <Separator className='mb-8' />
          <div className='mb-8 grid grid-cols-2 gap-8'>
            <div>
              <h3 className='mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase'>
                Bill To
              </h3>
              <p className='font-medium'>{quotation.client_name}</p>
              <p className='text-sm text-muted-foreground'>
                {quotation.client_email}
              </p>
              {quotation.client_address && (
                <p className='text-sm text-muted-foreground'>
                  {quotation.client_address}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Issue Date</span>
                <span className='font-medium'>
                  {formatDate(quotation.issue_date)}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Valid Until</span>
                <span className='font-medium'>
                  {formatDate(quotation.valid_until)}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Currency</span>
                <span className='font-medium'>{quotation.currency}</span>
              </div>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-[50%]'>Description</TableHead>
                <TableHead className='text-right'>Qty</TableHead>
                <TableHead className='text-right'>Unit Price</TableHead>
                <TableHead className='text-right'>Tax</TableHead>
                <TableHead className='text-right'>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotation.line_items.map(
                (item: import('@/lib/types').QuotationItem) => (
                  <TableRow key={item.id}>
                    <TableCell className='font-medium'>
                      {item.description}
                    </TableCell>
                    <TableCell className='text-right'>
                      {item.quantity}
                    </TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(
                        item.unit_price,
                        quotation.currency ?? 'USD'
                      )}
                    </TableCell>
                    <TableCell className='text-right'>
                      {item.tax_rate}%
                    </TableCell>
                    <TableCell className='text-right font-medium'>
                      {formatCurrency(item.amount, quotation.currency ?? 'USD')}
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
          <div className='mt-6 flex justify-end'>
            <div className='w-72 space-y-2'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Subtotal</span>
                <span className='tabular-nums'>
                  {formatCurrency(
                    quotation.subtotal,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              {quotation.discount_value > 0 && (
                <div className='flex justify-between text-sm text-destructive'>
                  <span>
                    Discount{' '}
                    {quotation.discount_type === 'percentage'
                      ? `(${quotation.discount_value}%)`
                      : ''}
                  </span>
                  <span className='tabular-nums'>
                    -
                    {formatCurrency(
                      quotation.discount_type === 'percentage'
                        ? quotation.subtotal * (quotation.discount_value / 100)
                        : quotation.discount_value,
                      quotation.currency ?? 'USD'
                    )}
                  </span>
                </div>
              )}
              <div className='flex justify-between text-sm'>
                <span>Tax ({quotation.tax_rate}%)</span>
                <span className='tabular-nums'>
                  {formatCurrency(
                    quotation.tax_amount,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              <Separator />
              <div className='flex justify-between text-xl font-bold'>
                <span>Total</span>
                <span className='tabular-nums'>
                  {formatCurrency(quotation.total, quotation.currency ?? 'USD')}
                </span>
              </div>
            </div>
          </div>
          {(quotation.notes || quotation.terms_and_conditions) && (
            <>
              <Separator className='my-8' />
              {quotation.notes && (
                <div className='mb-6'>
                  <h3 className='mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase'>
                    Notes
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    {quotation.notes}
                  </p>
                </div>
              )}
              {quotation.terms_and_conditions && (
                <div>
                  <h3 className='mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase'>
                    Terms & Conditions
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    {quotation.terms_and_conditions}
                  </p>
                </div>
              )}
            </>
          )}
          <div className='mt-12 border-t pt-6 text-center text-xs text-muted-foreground print:mt-8'>
            <p>
              Generated by QMaker &middot; {format(new Date(), 'dd MMM yyyy')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/preview/')(
  {
    component: QuotationPreviewPage,
  }
)

function QuotationPreviewPage() {
  const { id } = Route.useParams()
  return <QuotationPreview id={id} />
}
