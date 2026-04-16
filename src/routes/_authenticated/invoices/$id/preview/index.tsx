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
      <div className='sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 print:hidden'>
        <div className='mx-auto flex max-w-5xl items-center justify-between px-4 py-3'>
          <div className='flex items-center gap-2 sm:gap-4'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => (window.location.href = `/invoices/${id}`)}
              className='-ms-2'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div className='overflow-hidden'>
              <h3 className='truncate text-sm font-bold'>{invoice.number}</h3>
              <div className='flex items-center gap-2'>
                <StatusBadge status={invoice.status} className='h-4 px-1 text-[9px] uppercase' />
                {isOverdue && <Badge variant='destructive' className='h-4 px-1 text-[9px] uppercase'>Overdue</Badge>}
              </div>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm' onClick={() => window.print()} className='hidden sm:flex h-8'>
              <Printer className='me-1 h-4 w-4' /> Print
            </Button>
            <Button variant='outline' size='icon' onClick={() => window.print()} className='sm:hidden h-8 w-8'>
              <Printer className='h-4 w-4' />
            </Button>
            <Button size='sm' onClick={() => downloadInvoicePDF(invoice)} className='hidden sm:flex h-8'>
              <Download className='me-1 h-4 w-4' /> Download
            </Button>
            <Button size='icon' onClick={() => downloadInvoicePDF(invoice)} className='sm:hidden h-8 w-8'>
              <Download className='h-4 w-4' />
            </Button>
          </div>
        </div>
      </div>

      <div className='mx-auto max-w-5xl p-0 sm:p-8 print:max-w-none print:p-0'>
        <div className='bg-white p-6 sm:rounded-xl sm:p-12 sm:shadow-md print:rounded-none print:p-0 print:shadow-none'>
          {/* Header Section */}
          <div className='mb-12 flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between'>
            <div className='flex flex-col gap-2'>
              <div className='inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white font-black text-xl'>
                I
              </div>
              <h1 className='mt-4 text-4xl font-black tracking-tighter uppercase text-foreground'>
                Invoice
              </h1>
              <p className='text-lg font-bold text-primary'>
                {invoice.number}
              </p>
            </div>
            <div className='flex flex-col gap-1 sm:text-right'>
              <p className='text-sm font-black uppercase tracking-widest text-foreground'>Your Company Name</p>
              <div className='text-xs text-muted-foreground leading-relaxed'>
                <p>123 Business Street</p>
                <p>New York, NY 10001</p>
                <p className='mt-1 font-medium text-foreground'>contact@company.com</p>
                <p>+1 (555) 000-0000</p>
              </div>
            </div>
          </div>

          {/* Billing & Info Section */}
          <div className='mb-12 grid grid-cols-1 gap-10 border-y border-muted py-10 sm:grid-cols-2'>
            <div className='flex flex-col gap-4'>
              <h3 className='text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground'>
                Bill To
              </h3>
              <div className='flex flex-col gap-1'>
                <p className='text-xl font-black leading-tight text-foreground'>{invoice.client_name}</p>
                <p className='text-sm font-medium text-muted-foreground'>
                  {invoice.client_email}
                </p>
                {invoice.client_address && (
                  <p className='mt-2 max-w-xs text-xs text-muted-foreground leading-relaxed italic'>
                    {invoice.client_address}
                  </p>
                )}
              </div>
            </div>
            <div className='flex flex-col gap-4 sm:items-end sm:text-right'>
              <h3 className='text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground'>
                Details
              </h3>
              <div className='flex flex-col gap-2 w-full max-w-[240px] sm:max-w-none'>
                <div className='flex justify-between sm:justify-end sm:gap-12 border-b border-muted/50 pb-1'>
                  <span className='text-[10px] font-bold uppercase text-muted-foreground'>Issue Date</span>
                  <span className='text-sm font-black'>{formatDate(invoice.issue_date)}</span>
                </div>
                <div className='flex justify-between sm:justify-end sm:gap-12 border-b border-muted/50 pb-1'>
                  <span className='text-[10px] font-bold uppercase text-muted-foreground'>Due Date</span>
                  <span className='text-sm font-black text-destructive'>{formatDate(invoice.due_date)}</span>
                </div>
                <div className='flex justify-between sm:justify-end sm:gap-12'>
                  <span className='text-[10px] font-bold uppercase text-muted-foreground'>Currency</span>
                  <span className='text-sm font-black uppercase'>{invoice.currency}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className='-mx-6 sm:mx-0'>
            <Table>
              <TableHeader>
                <TableRow className='hover:bg-transparent border-none bg-muted/50'>
                  <TableHead className='h-12 px-6 text-[10px] font-black uppercase tracking-widest text-foreground'>Description</TableHead>
                  <TableHead className='h-12 px-4 text-right text-[10px] font-black uppercase tracking-widest text-foreground'>Qty</TableHead>
                  <TableHead className='h-12 px-4 text-right text-[10px] font-black uppercase tracking-widest text-foreground hidden sm:table-cell'>Price</TableHead>
                  <TableHead className='h-12 px-6 text-right text-[10px] font-black uppercase tracking-widest text-foreground'>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.line_items.map((item: any) => (
                  <TableRow key={item.id} className='hover:bg-transparent border-muted/50'>
                    <TableCell className='py-6 px-6 align-top'>
                      <p className='font-bold text-sm text-foreground'>{item.description}</p>
                    </TableCell>
                    <TableCell className='py-6 px-4 text-right align-top text-sm font-medium'>{item.quantity}</TableCell>
                    <TableCell className='py-6 px-4 text-right align-top text-sm font-medium hidden sm:table-cell'>
                      {formatCurrency(item.unit_price, invoice.currency ?? 'USD')}
                    </TableCell>
                    <TableCell className='py-6 px-6 text-right align-top font-black text-sm text-foreground'>
                      {formatCurrency(item.amount, invoice.currency ?? 'USD')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totals Section */}
          <div className='mt-12 flex flex-col items-end gap-6 border-t-2 border-foreground pt-10'>
            <div className='w-full space-y-3 sm:w-80'>
              <div className='flex justify-between items-center px-2'>
                <span className='text-[10px] font-black uppercase tracking-widest text-muted-foreground'>Subtotal</span>
                <span className='text-sm font-bold text-foreground'>
                  {formatCurrency(invoice.subtotal, invoice.currency ?? 'USD')}
                </span>
              </div>
              {invoice.discount_value > 0 && (
                <div className='flex justify-between items-center bg-destructive/5 p-2 rounded'>
                  <span className='text-[10px] font-black uppercase tracking-widest text-destructive'>
                    Discount{' '}
                    {invoice.discount_type === 'percentage'
                      ? `(${invoice.discount_value}%)`
                      : ''}
                  </span>
                  <span className='text-sm font-black text-destructive'>
                    -
                    {formatCurrency(
                      invoice.discount_type === 'percentage'
                        ? invoice.subtotal * (invoice.discount_value / 100)
                        : invoice.discount_value,
                      invoice.currency ?? 'USD'
                    )}
                  </span>
                </div>
              )}
              <div className='flex justify-between items-center px-2'>
                <span className='text-[10px] font-black uppercase tracking-widest text-muted-foreground'>Tax ({invoice.tax_rate}%)</span>
                <span className='text-sm font-bold text-foreground'>
                  {formatCurrency(invoice.tax_amount, invoice.currency ?? 'USD')}
                </span>
              </div>
              <div className='mt-6 flex justify-between bg-foreground p-5 rounded-lg'>
                <span className='text-xs font-black uppercase tracking-[0.2em] text-white'>Grand Total</span>
                <span className='text-xl font-black text-white'>
                  {formatCurrency(invoice.total, invoice.currency ?? 'USD')}
                </span>
              </div>
              <div className='flex justify-between items-center px-2 pt-2'>
                <span className='text-[10px] font-black uppercase tracking-widest text-green-600'>Amount Paid</span>
                <span className='text-sm font-bold text-green-600'>
                  {formatCurrency(invoice.amount_paid, invoice.currency ?? 'USD')}
                </span>
              </div>
              <div className='flex justify-between items-center px-2 border-t border-muted pt-2'>
                <span className='text-[10px] font-black uppercase tracking-widest text-destructive'>Balance Due</span>
                <span className='text-sm font-black text-destructive'>
                  {formatCurrency(invoice.amount_due, invoice.currency ?? 'USD')}
                </span>
              </div>
            </div>
          </div>

          {/* Notes & Terms Section */}
          {(invoice.notes || invoice.terms_and_conditions) && (
            <div className='mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2'>
              {invoice.notes && (
                <div className='flex flex-col gap-3'>
                  <h3 className='text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground'>
                    Notes
                  </h3>
                  <p className='text-xs text-muted-foreground leading-relaxed'>
                    {invoice.notes}
                  </p>
                </div>
              )}
              {invoice.terms_and_conditions && (
                <div className='flex flex-col gap-3'>
                  <h3 className='text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground'>
                    Terms & Conditions
                  </h3>
                  <p className='text-xs text-muted-foreground leading-relaxed'>
                    {invoice.terms_and_conditions}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className='mt-20 border-t border-muted pt-8 text-center'>
            <p className='text-[10px] font-bold uppercase tracking-widest text-muted-foreground'>
              Generated via QMaker &middot; {format(new Date(), 'dd MMM yyyy')}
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
