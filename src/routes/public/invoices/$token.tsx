/* eslint-disable react-refresh/only-export-components */
import { createFileRoute } from '@tanstack/react-router'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { invoices } from '@/features/invoices/data/mock-data'

function PublicInvoice({ token }: { token: string }) {
  const invoice = invoices.find((q) => q.share_token === token)

  if (!invoice) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <div className='max-w-md space-y-4 p-8 text-center'>
          <h1 className='text-2xl font-bold'>Invoice Not Found</h1>
          <p className='text-muted-foreground'>
            This invoice may have been removed or the link is invalid.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className='flex min-h-screen items-center justify-center bg-muted/30 p-4'>
      <div className='w-full max-w-3xl rounded-xl bg-white p-8 shadow-sm'>
        <div className='mb-8 flex items-start justify-between'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>Invoice</h1>
            <p className='mt-1 text-lg text-muted-foreground'>
              {invoice.number}
            </p>
          </div>
          <div className='text-right'>
            <Badge
              variant={invoice.status === 'paid' ? 'default' : 'secondary'}
            >
              {invoice.status}
            </Badge>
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
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead className='text-right'>Qty</TableHead>
              <TableHead className='text-right'>Unit Price</TableHead>
              <TableHead className='text-right'>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoice.line_items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.description}</TableCell>
                <TableCell className='text-right'>{item.quantity}</TableCell>
                <TableCell className='text-right'>
                  {formatCurrency(item.unit_price)}
                </TableCell>
                <TableCell className='text-right font-medium'>
                  {formatCurrency(item.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className='mt-6 flex justify-end'>
          <div className='w-72 space-y-2'>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span>Tax</span>
              <span>{formatCurrency(invoice.tax_amount)}</span>
            </div>
            <Separator />
            <div className='flex justify-between text-xl font-bold'>
              <span>Total</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span>Paid</span>
              <span className='text-green-600'>
                {formatCurrency(invoice.amount_paid)}
              </span>
            </div>
            <div className='flex justify-between font-semibold'>
              <span>Due</span>
              <span className='text-destructive'>
                {formatCurrency(invoice.amount_due)}
              </span>
            </div>
          </div>
        </div>
        <div className='mt-8 flex justify-center'>
          <Button
            size='lg'
            onClick={() => alert('Online payment integration coming soon!')}
          >
            Pay Now
          </Button>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/public/invoices/$token')({
  component: PublicInvoicePage,
})

function PublicInvoicePage() {
  const { token } = Route.useParams()
  return <PublicInvoice token={token} />
}
