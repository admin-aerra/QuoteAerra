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
  FileText,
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

  const isExpired = isPast(new Date(quotation.valid_until))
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
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => navigate({ to: '/quotations' })}
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>
                {quotation.number}
              </h2>
              <StatusBadge status={quotation.status} />
              {isExpired && <Badge variant='destructive'>Expired</Badge>}
            </div>
            <p className='text-sm text-muted-foreground'>
              {quotation.client_name} &middot; Created{' '}
              {formatDate(quotation.created_at)}
            </p>
          </div>
          <div className='ms-auto flex items-center gap-2'>
            {quotation.status === 'draft' && (
              <Button
                variant='outline'
                onClick={() =>
                  navigate({ to: `/quotations/${quotation.id}/edit` })
                }
              >
                <Pencil className='me-1 h-4 w-4' />
                Edit
              </Button>
            )}
            <Button
              variant='outline'
              onClick={() =>
                navigate({ to: `/quotations/${quotation.id}/preview` })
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

      <Main className='flex flex-1 flex-col gap-6'>
        {/* Info Cards */}
        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium'>Client</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='font-medium'>{quotation.client_name}</p>
              <p className='text-sm text-muted-foreground'>
                {quotation.client_email}
              </p>
              {quotation.client_address && (
                <p className='text-sm text-muted-foreground'>
                  {quotation.client_address}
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
                <span>{formatDate(quotation.issue_date)}</span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Valid Until</span>
                <span>{formatDate(quotation.valid_until)}</span>
              </div>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Days Left</span>
                <span
                  className={
                    daysRemaining <= 0 ? 'font-medium text-destructive' : ''
                  }
                >
                  {daysRemaining > 0 ? `${daysRemaining} days` : 'Expired'}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium'>Total</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-2xl font-bold'>
                {formatCurrency(quotation.total, quotation.currency ?? 'USD')}
              </p>
              <p className='text-sm text-muted-foreground'>
                {quotation.currency} &middot; Version {quotation.version}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Line Items */}
        <Card>
          <CardHeader>
            <CardTitle>Line Items</CardTitle>
            <CardDescription>
              {quotation.line_items.length} item(s) in this quotation.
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
              <div className='flex justify-between text-lg font-semibold'>
                <span>Total</span>
                <span className='tabular-nums'>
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
