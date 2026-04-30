/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import {
  ArrowLeft,
  Pencil,
  Eye,
  Download,
  Copy,
  Share2,
  Trash2,
  MoreHorizontal,
  ArrowRightLeft,
  Calendar,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { downloadQuotationPDF } from '@/lib/pdf/quotation-pdf'
import type { Quotation } from '@/lib/types'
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
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ShareDialog } from '@/components/share-dialog'
import {
  useQuotation,
  useDeleteQuotation,
} from '@/features/quotations/hooks/use-quotations'

function QuotationDetail({ id }: { id: string }) {
  const navigate = useNavigate()
  const [shareOpen, setShareOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { data: quotation, isLoading } = useQuotation(id)
  const deleteMutation = useDeleteQuotation()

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

  if (!quotation) throw notFound()

  const handleDelete = () => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        navigate({ to: '/quotations' })
      },
    })
  }

  const isConverted = quotation.status === 'converted'
  const isExpired =
    quotation.status === 'expired' ||
    (quotation.valid_until && new Date(quotation.valid_until) < new Date())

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
                  status={quotation.status || 'draft'}
                  className='h-4 px-1 text-[9px] uppercase'
                />
              </div>
            </div>
          </div>
          <div className='flex items-center gap-1.5'>
            {!isConverted && (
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
            {!isConverted &&
              (quotation.status === 'accepted' ||
                quotation.status === 'sent') && (
                <Button
                  variant='default'
                  size='sm'
                  onClick={() =>
                    navigate({ to: `/quotations/${quotation.id}/convert` })
                  }
                  className='h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm'
                >
                  <ArrowRightLeft className='me-1 h-3 w-3' />
                  <span>Convert</span>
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
                  onClick={() => downloadQuotationPDF(quotation as any)}
                >
                  <Download className='me-2 h-4 w-4' /> Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShareOpen(true)}>
                  <Share2 className='me-2 h-4 w-4' /> Share Link
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    toast.info('Duplicating quotation...')
                  }}
                >
                  <Copy className='me-2 h-4 w-4' /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant='destructive'
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className='me-2 h-4 w-4' /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Banner for Status */}
        {isConverted && (
          <div className='flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800'>
            <div className='rounded-full bg-green-100 p-1'>
              <ArrowRightLeft className='h-4 w-4' />
            </div>
            <div className='flex-1 text-sm'>
              <p className='font-bold'>Quotation converted to invoice</p>
              <p className='text-xs opacity-90'>
                This quotation is now an active invoice and cannot be modified.
              </p>
            </div>
            <Button
              size='sm'
              variant='outline'
              className='h-8 border-green-200 bg-white hover:bg-green-50'
              asChild
            >
              <Link to='/invoices'>View Invoice</Link>
            </Button>
          </div>
        )}

        {isExpired && !isConverted && (
          <div className='flex items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-destructive'>
            <div className='rounded-full bg-destructive/10 p-1'>
              <Calendar className='h-4 w-4' />
            </div>
            <div className='flex-1 text-sm'>
              <p className='font-bold text-destructive'>Quotation expired</p>
              <p className='text-xs opacity-90'>
                The validity date for this quotation has passed.
              </p>
            </div>
            <Button
              size='sm'
              variant='outline'
              className='h-8 border-destructive/20 bg-white hover:bg-destructive/5'
              onClick={() =>
                navigate({ to: `/quotations/${quotation.id}/edit` })
              }
            >
              Extend Date
            </Button>
          </div>
        )}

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
                        <span className='text-muted-foreground'>Status</span>
                        <StatusBadge status={quotation.status || 'draft'} />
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
              <span className='text-3xl font-black tracking-tight text-primary'>
                {formatCurrency(
                  quotation.total ?? 0,
                  quotation.currency ?? 'USD'
                )}
              </span>
              <span className='text-xs font-medium text-muted-foreground uppercase'>
                {quotation.currency}
              </span>
            </div>
            <div className='mt-4 flex flex-col gap-2 border-t pt-4'>
              <div className='flex justify-between text-xs'>
                <span className='text-muted-foreground uppercase'>
                  Subtotal
                </span>
                <span className='font-bold'>
                  {formatCurrency(
                    quotation.subtotal ?? 0,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              <div className='flex justify-between text-xs'>
                <span className='text-muted-foreground uppercase'>Tax</span>
                <span className='font-bold'>
                  {formatCurrency(
                    quotation.tax_amount ?? 0,
                    quotation.currency ?? 'USD'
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
                {((quotation.line_items as any[]) || []).length} Items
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
                  {((quotation.line_items as any[]) || []).map((item: any) => (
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
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile List View */}
            <div className='flex flex-col divide-y sm:hidden'>
              {((quotation.line_items as any[]) || []).map((item: any) => (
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
                      {formatCurrency(item.amount, quotation.currency ?? 'USD')}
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
                  {formatCurrency(
                    quotation.subtotal ?? 0,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              {(quotation.discount_value ?? 0) > 0 && (
                <div className='flex justify-between text-sm text-destructive'>
                  <span>Discount</span>
                  <span className='font-medium'>
                    -
                    {formatCurrency(
                      quotation.discount_type === 'percentage'
                        ? (quotation.subtotal ?? 0) *
                            ((quotation.discount_value ?? 0) / 100)
                        : (quotation.discount_value ?? 0),
                      quotation.currency ?? 'USD'
                    )}
                  </span>
                </div>
              )}
              <div className='flex justify-between text-sm text-muted-foreground'>
                <span>Tax ({quotation.tax_rate ?? 0}%)</span>
                <span className='font-medium text-foreground'>
                  {formatCurrency(
                    quotation.tax_amount ?? 0,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
              <Separator className='my-2' />
              <div className='flex justify-between text-lg font-black'>
                <span>Total</span>
                <span className='text-primary'>
                  {formatCurrency(
                    quotation.total ?? 0,
                    quotation.currency ?? 'USD'
                  )}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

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
      </Main>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        entityType='quotation'
        entityId={quotation?.id ?? ''}
        existingToken={
          (quotation as Record<string, unknown>)?.share_token as
            | string
            | undefined
        }
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title='Delete Quotation'
        desc='Are you sure you want to delete this quotation? This action cannot be undone.'
        confirmText='Delete'
        variant='destructive'
        isLoading={deleteMutation.isPending}
        handleConfirm={handleDelete}
      />
    </>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/')({
  component: QuotationDetailPage,
})

function QuotationDetailPage() {
  const { id } = Route.useParams()
  return <QuotationDetail id={id} />
}
