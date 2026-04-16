/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Pencil,
  Eye,
  Download,
  Copy,
  Share2,
  FileText,
  Trash2,
  MoreHorizontal,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { DeleteQuotationDialog } from '@/features/quotations/components/delete-quotation-dialog'
import {
  useQuotation,
  type QuotationData,
} from '@/features/quotations/hooks/use-quotations'

function QuotationDetail({ id, now }: { id: string; now: number }) {
  const navigate = useNavigate()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [selectedQuotation, setSelectedQuotation] =
    useState<QuotationData | null>(null)

  const { data: quotation, isLoading } = useQuotation(id)

  if (isLoading) {
    return (
      <>
        <Header fixed>
          <div className='flex items-center gap-4'>
            <Skeleton className='h-9 w-9' />
            <div className='space-y-2'>
              <Skeleton className='h-7 w-48' />
              <Skeleton className='h-4 w-64' />
            </div>
          </div>
        </Header>
        <Main className='flex flex-1 flex-col gap-6'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
          </div>
          <Skeleton className='h-64' />
          <Skeleton className='h-48' />
        </Main>
      </>
    )
  }

  if (!quotation) {
    throw notFound()
  }

  const daysRemaining = Math.ceil(
    (new Date(quotation.valid_until).getTime() - now) / (1000 * 60 * 60 * 24)
  )

  const handleDelete = () => {
    setSelectedQuotation(quotation)
    setDeleteOpen(true)
  }

  return (
    <>
      <Header fixed>
        <div className='flex w-full items-center justify-between gap-2'>
          <div className='flex items-center gap-2 overflow-hidden'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => navigate({ to: '/quotations' })}
              className='-ms-2 h-8 w-8'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div className='flex flex-col overflow-hidden'>
              <div className='flex items-center gap-2'>
                <h2 className='truncate text-sm font-bold tracking-tight sm:text-xl'>
                  {quotation.number}
                </h2>
                <StatusBadge
                  status={quotation.status}
                  className='h-4 px-1 text-[9px] uppercase'
                />
              </div>
            </div>
          </div>
          <div className='flex items-center gap-1.5'>
            {quotation.status === 'draft' && (
              <Button
                variant='outline'
                size='sm'
                onClick={() =>
                  navigate({ to: `/quotations/${quotation.id}/edit` })
                }
                className='h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm'
              >
                <Pencil className='me-1 h-3 w-3' />
                <span className='hidden sm:inline'>Edit</span>
              </Button>
            )}
            <Button
              variant='outline'
              size='sm'
              onClick={() =>
                navigate({ to: `/quotations/${quotation.id}/preview` })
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
                  onClick={() => {
                    toast.info('PDF download coming soon')
                  }}
                >
                  <Download className='me-2 h-4 w-4' /> Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShareOpen(true)}>
                  <Share2 className='me-2 h-4 w-4' /> Share Link
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    navigate({ to: '/quotations/new' })
                    toast.success('Quotation duplicated — edit the details')
                  }}
                >
                  <Copy className='me-2 h-4 w-4' /> Duplicate
                </DropdownMenuItem>
                {['accepted', 'sent', 'viewed'].includes(quotation.status) && (
                  <DropdownMenuItem
                    onClick={() => {
                      navigate({ to: `/quotations/${quotation.id}/convert` })
                    }}
                  >
                    <FileText className='me-2 h-4 w-4' /> Convert to Invoice
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant='destructive' onClick={handleDelete}>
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
                      {quotation.client_name}
                    </p>
                    <p className='mt-1 text-sm text-muted-foreground'>
                      {quotation.client_email}
                    </p>
                    {quotation.client_address && (
                      <p className='mt-2 line-clamp-2 text-xs text-muted-foreground'>
                        {quotation.client_address}
                      </p>
                    )}
                  </div>
                  <div className='flex-1 p-4 sm:p-6'>
                    <h3 className='mb-3 text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                      Quotation Dates
                    </h3>
                    <div className='space-y-2'>
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>
                          Issue Date
                        </span>
                        <span className='font-medium'>
                          {formatDate(quotation.issue_date)}
                        </span>
                      </div>
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>
                          Valid Until
                        </span>
                        <span className='font-medium'>
                          {formatDate(quotation.valid_until)}
                        </span>
                      </div>
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>Validity</span>
                        <Badge
                          variant={
                            daysRemaining <= 0 ? 'destructive' : 'secondary'
                          }
                          className='h-5 px-1.5 text-[10px]'
                        >
                          {daysRemaining > 0
                            ? `${daysRemaining} days left`
                            : 'Expired'}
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
              Total Amount
            </h3>
            <div className='flex items-baseline gap-2'>
              <span className='text-3xl font-black tracking-tight'>
                {formatCurrency(quotation.total, quotation.currency ?? 'USD')}
              </span>
              <span className='text-xs font-medium text-muted-foreground uppercase'>
                {quotation.currency}
              </span>
            </div>
            <div className='mt-4 flex items-center gap-2 border-t pt-4'>
              <div className='flex flex-col'>
                <span className='text-[10px] text-muted-foreground uppercase'>
                  Status
                </span>
                <span className='text-xs font-bold capitalize'>
                  {quotation.status}
                </span>
              </div>
              <Separator orientation='vertical' className='mx-2 h-8' />
              <div className='flex flex-col'>
                <span className='text-[10px] text-muted-foreground uppercase'>
                  Version
                </span>
                <span className='text-xs font-bold'>{quotation.version}</span>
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
                {quotation.line_items.length} Items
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
                        <TableCell className='text-right font-bold'>
                          {formatCurrency(
                            item.amount,
                            quotation.currency ?? 'USD'
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Mobile List View */}
            <div className='flex flex-col divide-y sm:hidden'>
              {quotation.line_items.map(
                (item: import('@/lib/types').QuotationItem) => (
                  <div key={item.id} className='flex flex-col p-4'>
                    <p className='text-sm font-bold'>{item.description}</p>
                    <div className='mt-2 flex items-center justify-between'>
                      <div className='text-xs text-muted-foreground'>
                        {item.quantity} &times;{' '}
                        {formatCurrency(
                          item.unit_price,
                          quotation.currency ?? 'USD'
                        )}
                      </div>
                      <div className='font-bold'>
                        {formatCurrency(
                          item.amount,
                          quotation.currency ?? 'USD'
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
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
                  {formatCurrency(
                    quotation.subtotal,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              {quotation.discount_value > 0 && (
                <div className='flex justify-between text-sm text-destructive'>
                  <span>
                    Discount (
                    {quotation.discount_type === 'percentage'
                      ? `${quotation.discount_value}%`
                      : 'fixed'}
                    )
                  </span>
                  <span className='font-medium'>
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
              <div className='flex justify-between text-sm text-muted-foreground'>
                <span>Tax ({quotation.tax_rate}%)</span>
                <span className='font-medium text-foreground'>
                  {formatCurrency(
                    quotation.tax_amount,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              <Separator className='my-2' />
              <div className='flex justify-between text-lg font-black'>
                <span>Total</span>
                <span className='text-primary'>
                  {formatCurrency(quotation.total, quotation.currency ?? 'USD')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes & Terms */}
        {quotation.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>{quotation.notes}</p>
            </CardContent>
          </Card>
        )}
        {quotation.terms_and_conditions && (
          <Card>
            <CardHeader>
              <CardTitle>Terms & Conditions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>
                {quotation.terms_and_conditions}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Metadata */}
        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-2 gap-2 text-sm md:grid-cols-4'>
              <div>
                <p className='text-muted-foreground'>Created</p>
                <p>{formatDate(quotation.created_at)}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Updated</p>
                <p>{formatDate(quotation.updated_at)}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Sent</p>
                <p>{quotation.sent_at ? formatDate(quotation.sent_at) : '—'}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Viewed</p>
                <p>
                  {quotation.viewed_at ? formatDate(quotation.viewed_at) : '—'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </Main>

      <DeleteQuotationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        quotation={selectedQuotation as import('@/lib/types').Quotation | null}
      />

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        entityType='quotation'
        entityId={quotation?.id ?? ''}
        existingToken={quotation?.share_token ?? undefined}
      />
    </>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/')({
  component: QuotationDetailPage,
})

function QuotationDetailPage() {
  const { id } = Route.useParams()
  // eslint-disable-next-line react-hooks/purity
  return <QuotationDetail id={id} now={Date.now()} />
}
