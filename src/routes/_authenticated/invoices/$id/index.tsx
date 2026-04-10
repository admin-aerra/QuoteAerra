import { useState } from 'react'
import { isPast } from 'date-fns'
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Pencil,
  Eye,
  Download,
  Copy,
  Share2,
  CreditCard,
  Trash2,
  MoreHorizontal,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ShareDialog } from '@/components/share-dialog'
import { PaymentHistoryTable } from '@/features/invoices/components/payment-history-table'
import {
  useInvoice,
  useInvoicePayments,
} from '@/features/invoices/hooks/use-invoices'

function InvoiceDetail({ id }: { id: string }) {
  const navigate = useNavigate()
  const [shareOpen, setShareOpen] = useState(false)
  const { data: invoice, isLoading } = useInvoice(id)
  const { data: payments } = useInvoicePayments(id)

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-10 w-full' />
          <Skeleton className='h-40 w-full' />
          <Skeleton className='h-40 w-full' />
          <Skeleton className='h-40 w-full' />
        </Main>
      </>
    )
  }

  if (!invoice) throw notFound()

  const amountDue =
    Number((invoice as Record<string, unknown>).total ?? 0) -
    Number((invoice as Record<string, unknown>).amount_paid ?? 0)

  const isOverdue =
    isPast(new Date(invoice.due_date)) &&
    invoice.status !== 'paid' &&
    invoice.status !== 'cancelled' &&
    invoice.status !== 'refunded'

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => navigate({ to: '/invoices' })}
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>
                {invoice.number}
              </h2>
              <StatusBadge status={invoice.status} />
              {isOverdue && <Badge variant='destructive'>Overdue</Badge>}
            </div>
            <p className='text-sm text-muted-foreground'>
              {invoice.client_name} &middot; Created{' '}
              {formatDate(invoice.created_at)}
            </p>
          </div>
          <div className='ms-auto flex items-center gap-2'>
            {invoice.status === 'draft' && (
              <Button
                variant='outline'
                onClick={() => navigate({ to: `/invoices/${invoice.id}/edit` })}
              >
                <Pencil className='me-1 h-4 w-4' />
                Edit
              </Button>
            )}
            {amountDue > 0 && (
              <Button
                variant='default'
                onClick={() =>
                  navigate({ to: `/invoices/${invoice.id}/payment` })
                }
              >
                <CreditCard className='me-1 h-4 w-4' />
                Record Payment
              </Button>
            )}
            <Button
              variant='outline'
              onClick={() =>
                navigate({ to: `/invoices/${invoice.id}/preview` })
              }
            >
              <Eye className='me-1 h-4 w-4' />
              Preview
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' size='icon'>
                  <MoreHorizontal className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem
                  onClick={() => toast.info('PDF download coming soon')}
                >
                  <Download className='me-2 h-4 w-4' /> Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShareOpen(true)}>
                  <Share2 className='me-2 h-4 w-4' /> Share Link
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    navigate({ to: '/invoices/new' })
                    toast.success('Invoice duplicated')
                  }}
                >
                  <Copy className='me-2 h-4 w-4' /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant='destructive'
                  onClick={() => toast.info('Delete invoice')}
                >
                  <Trash2 className='me-2 h-4 w-4' /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        {/* Info Cards */}
        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium'>Client</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='font-medium'>{invoice.client_name}</p>
              <p className='text-sm text-muted-foreground'>
                {invoice.client_email}
              </p>
              {invoice.client_address && (
                <p className='text-sm text-muted-foreground'>
                  {invoice.client_address}
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium'>Dates</CardTitle>
            </CardHeader>
            <CardContent className='space-y-1'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Issue</span>
                <span>{formatDate(invoice.issue_date)}</span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Due</span>
                <span>{formatDate(invoice.due_date)}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium'>Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Total</span>
                <span className='font-bold'>
                  {formatCurrency(invoice.total, invoice.currency ?? 'USD')}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Paid</span>
                <span className='text-green-600'>
                  {formatCurrency(
                    invoice.amount_paid,
                    invoice.currency ?? 'USD'
                  )}
                </span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Due</span>
                <span className='font-medium text-destructive'>
                  {formatCurrency(amountDue, invoice.currency ?? 'USD')}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Line Items */}
        <Card>
          <CardHeader>
            <CardTitle>Line Items</CardTitle>
            <CardDescription>
              {invoice.line_items.length} item(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className='text-right'>Qty</TableHead>
                  <TableHead className='text-right'>Unit Price</TableHead>
                  <TableHead className='text-right'>Tax</TableHead>
                  <TableHead className='text-right'>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(
                  invoice.line_items as unknown as Array<{
                    id: string
                    description: string
                    quantity: number
                    unit_price: number
                    tax_rate: number
                    amount: number
                  }>
                ).map((item) => (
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
                        invoice.currency ?? 'USD'
                      )}
                    </TableCell>
                    <TableCell className='text-right'>
                      {item.tax_rate}%
                    </TableCell>
                    <TableCell className='text-right font-medium'>
                      {formatCurrency(item.amount, invoice.currency ?? 'USD')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Financial Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='mx-auto max-w-sm space-y-2'>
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
              <div className='flex justify-between text-lg font-semibold'>
                <span>Total</span>
                <span className='tabular-nums'>
                  {formatCurrency(invoice.total, invoice.currency ?? 'USD')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>
              All payments recorded for this invoice.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PaymentHistoryTable payments={payments ?? []} />
          </CardContent>
        </Card>

        {invoice.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>{invoice.notes}</p>
            </CardContent>
          </Card>
        )}
        {invoice.terms_and_conditions && (
          <Card>
            <CardHeader>
              <CardTitle>Terms & Conditions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>
                {invoice.terms_and_conditions}
              </p>
            </CardContent>
          </Card>
        )}
      </Main>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        entityType='invoice'
        entityId={invoice?.id ?? ''}
        existingToken={
          (invoice as Record<string, unknown>)?.share_token as
            | string
            | undefined
        }
      />
    </>
  )
}

export const Route = createFileRoute('/_authenticated/invoices/$id/')({
  component: InvoiceDetailPage,
})

function InvoiceDetailPage() {
  const { id } = Route.useParams()
  return <InvoiceDetail id={id} />
}
