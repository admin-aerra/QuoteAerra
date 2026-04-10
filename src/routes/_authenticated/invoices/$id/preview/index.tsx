import { format, isPast } from 'date-fns'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowLeft, Printer, Download } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { downloadInvoicePDF } from '@/lib/pdf/invoice-pdf'
import type { InvoiceItem } from '@/lib/types'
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
import { useInvoice } from '@/features/invoices/hooks/use-invoices'

function InvoicePreview({ id }: { id: string }) {
  const { data: invoice, isLoading } = useInvoice(id)

  if (isLoading) {
    return (
      <div className='min-h-screen bg-muted/30'>
        <div className='mx-auto max-w-5xl p-8'>
          <Skeleton className='h-96 w-full rounded-xl' />
        </div>
      </div>
    )
  }

  if (!invoice) throw notFound()

  const isOverdue =
    isPast(new Date(invoice.due_date)) && invoice.status !== 'paid'

  return (
    <div className='min-h-screen bg-muted/30'>
      <div className='sticky top-0 z-50 border-b bg-background/95 backdrop-blur print:hidden'>
        <div className='mx-auto flex max-w-5xl items-center justify-between px-4 py-3'>
          <div className='flex items-center gap-4'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => (window.location.href = `/invoices/${id}`)}
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div>
              <h3 className='font-semibold'>{invoice.number}</h3>
              <div className='flex items-center gap-2'>
                <StatusBadge status={invoice.status} />
                {isOverdue && <Badge variant='destructive'>Overdue</Badge>}
              </div>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Button variant='outline' onClick={() => window.print()}>
              <Printer className='me-1 h-4 w-4' /> Print
            </Button>
            <Button onClick={() => downloadInvoicePDF(invoice)}>
              <Download className='me-1 h-4 w-4' /> Download PDF
            </Button>
          </div>
        </div>
      </div>

      <div className='mx-auto max-w-5xl p-8 print:max-w-none print:p-0'>
        <div className='rounded-xl bg-white p-8 shadow-sm print:rounded-none print:p-0 print:shadow-none'>
          <div className='mb-8 flex items-start justify-between'>
            <div>
              <h1 className='text-3xl font-bold tracking-tight'>Invoice</h1>
              <p className='mt-1 text-lg text-muted-foreground'>
                {invoice.number}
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
              <p className='font-medium'>{invoice.client_name}</p>
              <p className='text-sm text-muted-foreground'>
                {invoice.client_email}
              </p>
              {invoice.client_address && (
                <p className='text-sm text-muted-foreground'>
                  {invoice.client_address}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Issue Date</span>
                <span className='font-medium'>
                  {formatDate(invoice.issue_date)}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Due Date</span>
                <span className='font-medium'>
                  {formatDate(invoice.due_date)}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Currency</span>
                <span className='font-medium'>{invoice.currency}</span>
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
              {invoice.line_items.map((item: InvoiceItem) => (
                <TableRow key={item.id}>
                  <TableCell className='font-medium'>
                    {item.description}
                  </TableCell>
                  <TableCell className='text-right'>{item.quantity}</TableCell>
                  <TableCell className='text-right'>
                    {formatCurrency(item.unit_price, invoice.currency ?? 'USD')}
                  </TableCell>
                  <TableCell className='text-right'>{item.tax_rate}%</TableCell>
                  <TableCell className='text-right font-medium'>
                    {formatCurrency(item.amount, invoice.currency ?? 'USD')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className='mt-6 flex justify-end'>
            <div className='w-72 space-y-2'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Subtotal</span>
                <span className='tabular-nums'>
                  {formatCurrency(invoice.subtotal, invoice.currency ?? 'USD')}
                </span>
              </div>
              {invoice.discount_value > 0 && (
                <div className='flex justify-between text-sm text-destructive'>
                  <span>Discount</span>
                  <span className='tabular-nums'>
                    -
                    {formatCurrency(
                      invoice.discount_value,
                      invoice.currency ?? 'USD'
                    )}
                  </span>
                </div>
              )}
              <div className='flex justify-between text-sm'>
                <span>Tax ({invoice.tax_rate}%)</span>
                <span className='tabular-nums'>
                  {formatCurrency(
                    invoice.tax_amount,
                    invoice.currency ?? 'USD'
                  )}
                </span>
              </div>
              <Separator />
              <div className='flex justify-between text-xl font-bold'>
                <span>Total</span>
                <span className='tabular-nums'>
                  {formatCurrency(invoice.total, invoice.currency ?? 'USD')}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Amount Paid</span>
                <span className='text-green-600 tabular-nums'>
                  {formatCurrency(
                    invoice.amount_paid,
                    invoice.currency ?? 'USD'
                  )}
                </span>
              </div>
              <div className='flex justify-between font-semibold'>
                <span>Amount Due</span>
                <span className='text-destructive tabular-nums'>
                  {formatCurrency(
                    invoice.amount_due,
                    invoice.currency ?? 'USD'
                  )}
                </span>
              </div>
            </div>
          </div>
          {(invoice.notes || invoice.terms_and_conditions) && (
            <>
              <Separator className='my-8' />
              {invoice.notes && (
                <div className='mb-6'>
                  <h3 className='mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase'>
                    Notes
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    {invoice.notes}
                  </p>
                </div>
              )}
              {invoice.terms_and_conditions && (
                <div>
                  <h3 className='mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase'>
                    Terms & Conditions
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    {invoice.terms_and_conditions}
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

export const Route = createFileRoute('/_authenticated/invoices/$id/preview/')({
  component: InvoicePreviewPage,
})

function InvoicePreviewPage() {
  const { id } = Route.useParams()
  return <InvoicePreview id={id} />
}
