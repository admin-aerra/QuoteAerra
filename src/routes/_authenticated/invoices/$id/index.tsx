/* eslint-disable react-refresh/only-export-components */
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
        <div className='flex w-full items-center justify-between gap-2'>
          <div className='flex items-center gap-2 overflow-hidden'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => navigate({ to: '/invoices' })}
              className='-ms-2 h-8 w-8'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div className='flex flex-col overflow-hidden'>
              <div className='flex items-center gap-2'>
                <h2 className='truncate text-sm font-bold tracking-tight sm:text-xl'>
                  {invoice.number}
                </h2>
                <StatusBadge
                  status={invoice.status}
                  className='h-4 px-1 text-[9px] uppercase'
                />
              </div>
            </div>
          </div>
          <div className='flex items-center gap-1.5'>
            {invoice.status === 'draft' && (
              <Button
                variant='outline'
                size='sm'
                onClick={() => navigate({ to: `/invoices/${invoice.id}/edit` })}
                className='h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm'
              >
                <Pencil className='me-1 h-3 w-3' />
                <span className='hidden sm:inline'>Edit</span>
              </Button>
            )}
            {amountDue > 0 && (
              <Button
                variant='default'
                size='sm'
                onClick={() =>
                  navigate({ to: `/invoices/${invoice.id}/payment` })
                }
                className='h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm'
              >
                <CreditCard className='me-1 h-3 w-3' />
                <span>Pay</span>
              </Button>
            )}
            <Button
              variant='outline'
              size='sm'
              onClick={() =>
                navigate({ to: `/invoices/${invoice.id}/preview` })
              }
              className='h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm'
            >
              <Eye className='me-1 h-3 w-3' />
              <span>Preview</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' size='icon' className='h-8 w-8'>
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

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Quick Info Summary */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <div className='flex flex-col gap-4 lg:col-span-2'>
            <Card className='overflow-hidden shadow-none sm:shadow-sm'>
              <CardContent className='p-0'>
                <div className='flex flex-col divide-y sm:flex-row sm:divide-x sm:divide-y-0'>
                  <div className='flex-1 p-4 sm:p-6'>
                    <h3 className='mb-3 text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                      Client Information
                    </h3>
                    <p className='text-lg leading-none font-bold'>
                      {invoice.client_name}
                    </p>
                    <p className='mt-1 text-sm text-muted-foreground'>
                      {invoice.client_email}
                    </p>
                    {invoice.client_address && (
                      <p className='mt-2 line-clamp-2 text-xs text-muted-foreground'>
                        {invoice.client_address}
                      </p>
                    )}
                  </div>
                  <div className='flex-1 p-4 sm:p-6'>
                    <h3 className='mb-3 text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                      Invoice Dates
                    </h3>
                    <div className='space-y-2'>
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>
                          Issue Date
                        </span>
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
                        <span className='text-muted-foreground'>Status</span>
                        <Badge
                          variant={isOverdue ? 'destructive' : 'secondary'}
                          className='h-5 px-1.5 text-[10px]'
                        >
                          {isOverdue ? 'Overdue' : 'On Track'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className='flex flex-col justify-center bg-primary/[0.03] p-6 shadow-none sm:shadow-sm'>
            <h3 className='mb-1 text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
              Balance Due
            </h3>
            <div className='flex items-baseline gap-2'>
              <span className='text-3xl font-black tracking-tight text-destructive'>
                {formatCurrency(amountDue, invoice.currency ?? 'USD')}
              </span>
              <span className='text-xs font-medium text-muted-foreground uppercase'>
                {invoice.currency}
              </span>
            </div>
            <div className='mt-4 flex flex-col gap-2 border-t pt-4'>
              <div className='flex justify-between text-xs'>
                <span className='text-muted-foreground uppercase'>Total</span>
                <span className='font-bold'>
                  {formatCurrency(invoice.total, invoice.currency ?? 'USD')}
                </span>
              </div>
              <div className='flex justify-between text-xs'>
                <span className='text-muted-foreground uppercase'>Paid</span>
                <span className='font-bold text-green-600'>
                  {formatCurrency(
                    invoice.amount_paid,
                    invoice.currency ?? 'USD'
                  )}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Line Items */}
        <Card className='shadow-none sm:shadow-sm'>
          <CardHeader className='pb-3'>
            <div className='flex items-center justify-between'>
              <CardTitle className='text-base font-bold'>Line Items</CardTitle>
              <Badge variant='outline' className='font-mono text-[10px]'>
                {invoice.line_items.length} Items
              </Badge>
            </div>
          </CardHeader>
          <CardContent className='p-0 sm:p-6'>
            {/* Desktop Table View */}
            <div className='hidden sm:block'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-muted/30'>
                    <TableHead className='font-bold'>Description</TableHead>
                    <TableHead className='text-right font-bold'>Qty</TableHead>
                    <TableHead className='text-right font-bold'>
                      Unit Price
                    </TableHead>
                    <TableHead className='text-right font-bold'>
                      Amount
                    </TableHead>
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
                      <TableCell className='text-right font-bold'>
                        {formatCurrency(item.amount, invoice.currency ?? 'USD')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile List View */}
            <div className='flex flex-col divide-y sm:hidden'>
              {(
                invoice.line_items as unknown as Array<{
                  id: string
                  description: string
                  quantity: number
                  unit_price: number
                  amount: number
                }>
              ).map((item) => (
                <div key={item.id} className='flex flex-col p-4'>
                  <p className='text-sm font-bold'>{item.description}</p>
                  <div className='mt-2 flex items-center justify-between'>
                    <div className='text-xs text-muted-foreground'>
                      {item.quantity} &times;{' '}
                      {formatCurrency(
                        item.unit_price,
                        invoice.currency ?? 'USD'
                      )}
                    </div>
                    <div className='font-bold'>
                      {formatCurrency(item.amount, invoice.currency ?? 'USD')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card className='shadow-none sm:shadow-sm'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-base font-bold'>
              Financial Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='ms-auto max-w-md space-y-2'>
              <div className='flex justify-between text-sm text-muted-foreground'>
                <span>Subtotal</span>
                <span className='font-medium text-foreground'>
                  {formatCurrency(invoice.subtotal, invoice.currency ?? 'USD')}
                </span>
              </div>
              {invoice.discount_value > 0 && (
                <div className='flex justify-between text-sm text-destructive'>
                  <span>Discount</span>
                  <span className='font-medium'>
                    -
                    {formatCurrency(
                      invoice.discount_value,
                      invoice.currency ?? 'USD'
                    )}
                  </span>
                </div>
              )}
              <div className='flex justify-between text-sm text-muted-foreground'>
                <span>Tax ({invoice.tax_rate}%)</span>
                <span className='font-medium text-foreground'>
                  {formatCurrency(
                    invoice.tax_amount,
                    invoice.currency ?? 'USD'
                  )}
                </span>
              </div>
              <Separator className='my-2' />
              <div className='flex justify-between text-lg font-black'>
                <span>Total</span>
                <span className='text-primary'>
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
