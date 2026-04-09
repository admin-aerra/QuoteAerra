/* eslint-disable react-refresh/only-export-components */
import { createFileRoute } from '@tanstack/react-router'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { quotations } from '@/features/quotations/data/mock-data'

export function PublicQuotation({ token }: { token: string }) {
  // TODO: Replace with Supabase query by share_token
  const quotation = quotations.find((q) => q.share_token === token)

  if (!quotation) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Card className='w-full max-w-md'>
          <CardHeader>
            <CardTitle>Quotation Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-muted-foreground'>
              This quotation may have expired or the link is invalid.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const isExpired = new Date(quotation.valid_until) < new Date()

  return (
    <div className='flex min-h-screen items-center justify-center bg-muted/30 p-4'>
      <Card className='w-full max-w-3xl'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle className='text-2xl'>Quotation</CardTitle>
            <div className='flex items-center gap-2'>
              <Badge
                variant={
                  quotation.status === 'accepted' ? 'default' : 'secondary'
                }
              >
                {quotation.status}
              </Badge>
              {isExpired && <Badge variant='destructive'>Expired</Badge>}
            </div>
          </div>
          <p className='text-muted-foreground'>{quotation.number}</p>
        </CardHeader>
        <CardContent className='space-y-6'>
          {/* From/To */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <p className='text-sm font-medium'>From</p>
              <p className='text-sm text-muted-foreground'>Your Company</p>
            </div>
            <div>
              <p className='text-sm font-medium'>To</p>
              <p className='text-sm'>{quotation.client_name}</p>
              <p className='text-sm text-muted-foreground'>
                {quotation.client_email}
              </p>
              {quotation.client_address && (
                <p className='text-sm text-muted-foreground'>
                  {quotation.client_address}
                </p>
              )}
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4 text-sm'>
            <div>
              <span className='text-muted-foreground'>Issue Date: </span>
              {formatDate(quotation.issue_date)}
            </div>
            <div>
              <span className='text-muted-foreground'>Valid Until: </span>
              {formatDate(quotation.valid_until)}
            </div>
          </div>

          <Separator />

          {/* Line Items */}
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
              {quotation.line_items.map((item) => (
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

          {/* Totals */}
          <div className='flex justify-end'>
            <div className='w-64 space-y-1'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Subtotal</span>
                <span>{formatCurrency(quotation.subtotal)}</span>
              </div>
              {quotation.discount_value > 0 && (
                <div className='flex justify-between text-sm text-destructive'>
                  <span>Discount</span>
                  <span>-{formatCurrency(quotation.discount_value)}</span>
                </div>
              )}
              <div className='flex justify-between text-sm'>
                <span>Tax ({quotation.tax_rate}%)</span>
                <span>{formatCurrency(quotation.tax_amount)}</span>
              </div>
              <Separator />
              <div className='flex justify-between text-lg font-semibold'>
                <span>Total</span>
                <span>{formatCurrency(quotation.total)}</span>
              </div>
            </div>
          </div>

          {quotation.terms_and_conditions && (
            <>
              <Separator />
              <div>
                <p className='mb-1 text-sm font-medium'>Terms & Conditions</p>
                <p className='text-sm text-muted-foreground'>
                  {quotation.terms_and_conditions}
                </p>
              </div>
            </>
          )}

          {quotation.notes && (
            <>
              <Separator />
              <div>
                <p className='mb-1 text-sm font-medium'>Notes</p>
                <p className='text-sm text-muted-foreground'>
                  {quotation.notes}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export const Route = createFileRoute('/public/quotations/$token')({
  component: PublicQuotationPage,
})

function PublicQuotationPage() {
  const { token } = Route.useParams()
  return <PublicQuotation token={token} />
}
