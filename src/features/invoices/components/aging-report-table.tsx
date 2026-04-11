import { useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { formatCurrency, formatDate } from '@/lib/formatters'
import type { Invoice } from '@/lib/types'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const BUCKETS = [
  { key: 'current', label: 'Current', maxDays: 0 },
  { key: '1-30', label: '1–30 Days', minDays: 1, maxDays: 30 },
  { key: '31-60', label: '31–60 Days', minDays: 31, maxDays: 60 },
  { key: '61-90', label: '61–90 Days', minDays: 61, maxDays: 90 },
  { key: '90+', label: '90+ Days', minDays: 91 },
] as const

interface InvoiceWithBucket extends Invoice {
  daysOverdue: number
  bucket: string
}

function getAgingBucket(
  invoice: Invoice,
  now: Date
): { daysOverdue: number; bucket: string } {
  const dueDate = new Date(invoice.due_date)
  const daysOverdue = Math.floor(
    (now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  let bucket = 'current'
  if (daysOverdue > 90) bucket = '90+'
  else if (daysOverdue > 60) bucket = '61-90'
  else if (daysOverdue > 30) bucket = '31-60'
  else if (daysOverdue > 0) bucket = '1-30'

  return { daysOverdue, bucket }
}

interface AgingReportTableProps {
  invoices: Invoice[]
}

export function AgingReportTable({ invoices }: AgingReportTableProps) {
  const navigate = useNavigate()

  const bucketedInvoices = useMemo(() => {
    const now = new Date()
    const result: InvoiceWithBucket[] = []

    for (const inv of invoices) {
      if (
        inv.status === 'paid' ||
        inv.status === 'cancelled' ||
        inv.status === 'refunded'
      )
        continue
      if (inv.amount_due <= 0) continue

      const { daysOverdue, bucket } = getAgingBucket(inv, now)
      result.push({ ...inv, daysOverdue, bucket })
    }

    // Sort by days overdue descending (most overdue first)
    return result.sort((a, b) => b.daysOverdue - a.daysOverdue)
  }, [invoices])

  if (bucketedInvoices.length === 0) {
    return (
      <div className='rounded-md border p-8 text-center'>
        <p className='text-muted-foreground'>
          All invoices are up to date. No outstanding amounts.
        </p>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      {BUCKETS.map((bucketDef) => {
        const bucketInvoices = bucketedInvoices.filter(
          (inv) => inv.bucket === bucketDef.key
        )
        if (bucketInvoices.length === 0) return null

        const bucketTotal = bucketInvoices.reduce(
          (sum, inv) => sum + inv.amount_due,
          0
        )

        return (
          <div key={bucketDef.key} className='space-y-2'>
            <div className='flex items-center justify-between'>
              <h3 className='text-lg font-semibold'>{bucketDef.label}</h3>
              <span className='text-sm text-muted-foreground'>
                {bucketInvoices.length} invoice
                {bucketInvoices.length !== 1 ? 's' : ''} &middot;{' '}
                {formatCurrency(bucketTotal)}
              </span>
            </div>
            <div className='overflow-x-auto rounded-md border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead className='text-right'>Amount Due</TableHead>
                    <TableHead className='text-right'>Due Date</TableHead>
                    <TableHead className='text-right'>Days Overdue</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bucketInvoices.map((inv) => (
                    <TableRow
                      key={inv.id}
                      className='cursor-pointer hover:bg-muted/50'
                      onDoubleClick={() =>
                        navigate({ to: `/invoices/${inv.id}` })
                      }
                    >
                      <TableCell className='font-medium'>
                        {inv.number}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className='font-medium'>{inv.client_name}</p>
                          <p className='text-sm text-muted-foreground'>
                            {inv.client_email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className='text-right font-medium'>
                        {formatCurrency(inv.amount_due)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatDate(inv.due_date)}
                      </TableCell>
                      <TableCell className='text-right'>
                        <span
                          className={
                            inv.daysOverdue > 90
                              ? 'font-medium text-red-700'
                              : inv.daysOverdue > 60
                                ? 'font-medium text-red-500'
                                : inv.daysOverdue > 30
                                  ? 'font-medium text-orange-600'
                                  : inv.daysOverdue > 0
                                    ? 'font-medium text-yellow-600'
                                    : 'text-muted-foreground'
                          }
                        >
                          {inv.daysOverdue > 0
                            ? `${inv.daysOverdue} days`
                            : 'Not due'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={inv.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
