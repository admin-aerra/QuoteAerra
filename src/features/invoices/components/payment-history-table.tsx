import { formatCurrency, formatDate } from '@/lib/formatters'
import type { Payment } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const METHOD_LABELS: Record<string, string> = {
  bank_transfer: 'Bank Transfer',
  credit_card: 'Credit Card',
  paypal: 'PayPal',
  stripe: 'Stripe',
  cash: 'Cash',
  check: 'Check',
}

interface PaymentHistoryTableProps {
  payments: Payment[]
}

export function PaymentHistoryTable({ payments }: PaymentHistoryTableProps) {
  if (payments.length === 0) {
    return (
      <div className='rounded-md border p-6 text-center'>
        <p className='text-sm text-muted-foreground'>
          No payments have been recorded for this invoice yet.
        </p>
      </div>
    )
  }

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className='overflow-x-auto rounded-md border'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{formatDate(payment.payment_date)}</TableCell>
              <TableCell className='font-medium text-green-600'>
                {formatCurrency(payment.amount)}
              </TableCell>
              <TableCell>
                <Badge variant='outline'>
                  {METHOD_LABELS[payment.method] ?? payment.method}
                </Badge>
              </TableCell>
              <TableCell className='max-w-[200px] truncate text-sm text-muted-foreground'>
                {payment.notes || '—'}
              </TableCell>
            </TableRow>
          ))}
          {payments.length > 1 && (
            <TableRow className='bg-muted/50'>
              <TableCell className='font-semibold'>Total Paid</TableCell>
              <TableCell className='font-semibold text-green-600'>
                {formatCurrency(totalPaid)}
              </TableCell>
              <TableCell colSpan={2} />
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
