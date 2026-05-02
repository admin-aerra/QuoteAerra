import { format, isPast } from 'date-fns'
import { notFound } from '@tanstack/react-router'
import { Download, Printer } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import { downloadInvoicePDF } from '@/lib/pdf/invoice-pdf'
import { type Invoice } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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

interface InvoicePreviewViewProps {
  id: string
}

export function InvoicePreviewView({ id }: InvoicePreviewViewProps) {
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
    <div className='min-h-screen bg-muted/30 print:bg-white'>
      <div className='sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm print:hidden'>
        <div className='mx-auto flex max-w-5xl items-center justify-between p-4 px-8'>
          <div className='flex items-center gap-4'>
            <h1 className='text-lg font-semibold'>Invoice {invoice.number}</h1>
            <StatusBadge status={invoice.status} />
            {isOverdue && (
              <Badge variant='destructive' className='animate-pulse'>
                Overdue
              </Badge>
            )}
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => window.print()}
              className='hidden h-8 sm:flex'
            >
              <Printer className='me-1 h-4 w-4' /> Print
            </Button>
            <Button
              variant='outline'
              size='icon'
              onClick={() => window.print()}
              className='h-8 w-8 sm:hidden'
            >
              <Printer className='h-4 w-4' />
            </Button>
            <Button
              size='sm'
              onClick={() => downloadInvoicePDF(invoice as unknown as Invoice)}
              className='hidden h-8 sm:flex'
            >
              <Download className='me-1 h-4 w-4' /> Download
            </Button>
            <Button
              size='icon'
              onClick={() => downloadInvoicePDF(invoice as unknown as Invoice)}
              className='h-8 w-8 sm:hidden'
            >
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
              <h2 className='text-3xl font-bold tracking-tight text-primary'>
                INVOICE
              </h2>
              <p className='text-lg font-medium text-muted-foreground'>
                #{invoice.number}
              </p>
            </div>
            <div className='text-right'>
              <div className='mb-2 flex items-center justify-end gap-2'>
                <div className='h-8 w-8 rounded-full bg-primary/10' />
                <span className='text-xl font-bold tracking-tighter'>
                  AERRA
                </span>
              </div>
              <p className='text-sm text-muted-foreground'>
                Aerra Solutions Inc.
                <br />
                123 Business Ave, Suite 456
                <br />
                San Francisco, CA 94107
              </p>
            </div>
          </div>

          <Separator className='mb-12' />

          {/* Client & Info Grid */}
          <div className='mb-12 grid grid-cols-1 gap-12 sm:grid-cols-2'>
            <div>
              <p className='mb-4 text-sm font-bold tracking-wider text-muted-foreground uppercase'>
                Bill To
              </p>
              <h3 className='text-lg font-bold'>{invoice.client_name}</h3>
              {invoice.client_email && (
                <p className='text-sm text-muted-foreground'>
                  {invoice.client_email}
                </p>
              )}
              {invoice.client_address && (
                <p className='mt-2 text-sm whitespace-pre-wrap text-muted-foreground'>
                  {invoice.client_address}
                </p>
              )}
            </div>
            <div className='flex flex-col gap-4 sm:items-end'>
              <div className='grid grid-cols-2 gap-x-8 gap-y-2 text-sm'>
                <p className='font-medium text-muted-foreground'>Issue Date</p>
                <p className='text-right font-bold'>
                  {format(new Date(invoice.issue_date), 'MMM dd, yyyy')}
                </p>
                <p className='font-medium text-muted-foreground'>Due Date</p>
                <p className='text-right font-bold text-destructive'>
                  {format(new Date(invoice.due_date), 'MMM dd, yyyy')}
                </p>
                <p className='font-medium text-muted-foreground'>Currency</p>
                <p className='text-right font-bold'>{invoice.currency}</p>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className='mb-12'>
            <Table>
              <TableHeader>
                <TableRow className='hover:bg-transparent'>
                  <TableHead className='w-[50%] px-0 text-muted-foreground'>
                    Description
                  </TableHead>
                  <TableHead className='px-0 text-center text-muted-foreground'>
                    Qty
                  </TableHead>
                  <TableHead className='px-0 text-right text-muted-foreground'>
                    Price
                  </TableHead>
                  <TableHead className='px-0 text-right text-muted-foreground'>
                    Total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Fallback items if they exist on the object (as unknown as Invoice) */}
                {((invoice as unknown as Invoice).line_items || []).map(
                  (item) => (
                    <TableRow key={item.id} className='hover:bg-transparent'>
                      <TableCell className='px-0 py-4 align-top'>
                        <p className='font-bold'>{item.description}</p>
                      </TableCell>
                      <TableCell className='px-0 py-4 text-center align-top'>
                        {item.quantity}
                      </TableCell>
                      <TableCell className='px-0 py-4 text-right align-top'>
                        {formatCurrency(
                          item.unit_price,
                          invoice.currency as string
                        )}
                      </TableCell>
                      <TableCell className='px-0 py-4 text-right align-top font-bold'>
                        {formatCurrency(
                          item.amount,
                          invoice.currency as string
                        )}
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </div>

          {/* Totals Section */}
          <div className='flex flex-col gap-8 sm:flex-row sm:justify-end'>
            <div className='w-full space-y-3 sm:w-72'>
              <div className='flex justify-between text-sm'>
                <p className='text-muted-foreground'>Subtotal</p>
                <p className='font-medium'>
                  {formatCurrency(invoice.subtotal, invoice.currency as string)}
                </p>
              </div>
              {invoice.discount_value! > 0 && (
                <div className='flex justify-between text-sm'>
                  <p className='text-muted-foreground'>
                    Discount{' '}
                    {invoice.discount_type === 'percentage' &&
                      `(${invoice.discount_value}%)`}
                  </p>
                  <p className='font-medium text-destructive'>
                    -
                    {formatCurrency(
                      invoice.discount_type === 'percentage'
                        ? (invoice.subtotal * invoice.discount_value!) / 100
                        : invoice.discount_value!,
                      invoice.currency as string
                    )}
                  </p>
                </div>
              )}
              {invoice.tax_rate! > 0 && (
                <div className='flex justify-between text-sm'>
                  <p className='text-muted-foreground'>
                    Tax ({invoice.tax_rate}%)
                  </p>
                  <p className='font-medium'>
                    {formatCurrency(
                      invoice.tax_amount as number,
                      invoice.currency as string
                    )}
                  </p>
                </div>
              )}
              <Separator />
              <div className='flex justify-between'>
                <p className='text-lg font-bold'>Total</p>
                <p className='text-lg font-bold text-primary'>
                  {formatCurrency(
                    invoice.total as number,
                    invoice.currency as string
                  )}
                </p>
              </div>
              {invoice.amount_paid! > 0 && (
                <>
                  <div className='flex justify-between text-sm'>
                    <p className='text-muted-foreground'>Amount Paid</p>
                    <p className='font-medium text-green-600'>
                      {formatCurrency(
                        invoice.amount_paid as number,
                        invoice.currency as string
                      )}
                    </p>
                  </div>
                  <div className='flex justify-between rounded-lg bg-primary/5 p-3 font-bold'>
                    <p>Amount Due</p>
                    <p>
                      {formatCurrency(
                        invoice.amount_due as number,
                        invoice.currency as string
                      )}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Footer Section */}
          <div className='mt-24'>
            {invoice.notes && (
              <div className='mb-8'>
                <p className='mb-2 text-sm font-bold tracking-wider text-muted-foreground uppercase'>
                  Notes
                </p>
                <p className='text-sm text-muted-foreground'>{invoice.notes}</p>
              </div>
            )}
            {invoice.terms_and_conditions && (
              <div>
                <p className='mb-2 text-sm font-bold tracking-wider text-muted-foreground uppercase'>
                  Terms & Conditions
                </p>
                <p className='text-xs leading-relaxed text-muted-foreground'>
                  {invoice.terms_and_conditions}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const Separator = ({ className }: { className?: string }) => (
  <div className={`h-px w-full bg-muted-foreground/20 ${className}`} />
)
