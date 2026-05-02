import { useMemo } from 'react'
import { formatCurrency } from '@/lib/formatters'
import type { Invoice } from '@/lib/types'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const BUCKETS = [
  {
    key: 'current',
    label: 'Current',
    description: 'Not yet due',
    color: 'text-green-600',
  },
  {
    key: '1-30',
    label: '1–30 Days',
    description: '1-30 days overdue',
    color: 'text-yellow-600',
  },
  {
    key: '31-60',
    label: '31–60 Days',
    description: '31-60 days overdue',
    color: 'text-orange-600',
  },
  {
    key: '61-90',
    label: '61–90 Days',
    description: '61-90 days overdue',
    color: 'text-red-500',
  },
  {
    key: '90+',
    label: '90+ Days',
    description: 'Over 90 days overdue',
    color: 'text-red-700',
  },
] as const

interface AgingSummary {
  current: { count: number; total: number }
  '1-30': { count: number; total: number }
  '31-60': { count: number; total: number }
  '61-90': { count: number; total: number }
  '90+': { count: number; total: number }
}

function calculateAgingBuckets(invoices: Invoice[]): AgingSummary {
  const now = new Date()
  const summary: AgingSummary = {
    current: { count: 0, total: 0 },
    '1-30': { count: 0, total: 0 },
    '31-60': { count: 0, total: 0 },
    '61-90': { count: 0, total: 0 },
    '90+': { count: 0, total: 0 },
  }

  for (const inv of invoices) {
    if (
      inv.status === 'paid' ||
      inv.status === 'cancelled' ||
      inv.status === 'refunded'
    )
      continue
    if (inv.amount_due <= 0) continue

    const dueDate = new Date(inv.due_date)
    const daysOverdue = Math.floor(
      (now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    let bucket: keyof AgingSummary
    if (daysOverdue <= 0) bucket = 'current'
    else if (daysOverdue <= 30) bucket = '1-30'
    else if (daysOverdue <= 60) bucket = '31-60'
    else if (daysOverdue <= 90) bucket = '61-90'
    else bucket = '90+'

    summary[bucket].count++
    summary[bucket].total += inv.amount_due
  }

  // Round totals
  for (const key of Object.keys(summary) as (keyof AgingSummary)[]) {
    summary[key].total = Math.round(summary[key].total * 100) / 100
  }

  return summary
}

interface AgingSummaryCardsProps {
  invoices: Invoice[]
  isLoading?: boolean
}

export function AgingSummaryCards({
  invoices,
  isLoading,
}: AgingSummaryCardsProps) {
  const summary = useMemo(() => calculateAgingBuckets(invoices), [invoices])

  const totalOutstanding = BUCKETS.reduce(
    (sum, b) => sum + summary[b.key].total,
    0
  )

  if (isLoading) {
    return (
      <>
        {/* Total Outstanding Skeleton */}
        <Card className='border-2'>
          <CardHeader className='pb-2'>
            <Skeleton className='h-4 w-32' />
            <Skeleton className='mt-1 h-3 w-48' />
          </CardHeader>
          <CardContent>
            <Skeleton className='h-9 w-40' />
            <Skeleton className='mt-2 h-4 w-32' />
          </CardContent>
        </Card>

        {/* Bucket Cards Skeleton */}
        <div className='grid grid-cols-1 gap-4 max-md:grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'>
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className='pb-2'>
                <Skeleton className='h-4 w-24' />
                <Skeleton className='mt-1 h-3 w-32' />
              </CardHeader>
              <CardContent>
                <Skeleton className='h-8 w-28' />
                <Skeleton className='mt-2 h-4 w-20' />
              </CardContent>
            </Card>
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      {/* Total Outstanding */}
      <Card className='border-2'>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm font-medium'>
            Total Outstanding
          </CardTitle>
          <CardDescription>Across all aging buckets</CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-3xl font-bold'>
            {formatCurrency(totalOutstanding)}
          </p>
          <p className='text-sm text-muted-foreground'>
            {BUCKETS.reduce((sum, b) => sum + summary[b.key].count, 0)} unpaid
            invoices
          </p>
        </CardContent>
      </Card>

      {/* Bucket Cards */}
      <div className='grid grid-cols-1 gap-4 max-md:grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'>
        {BUCKETS.map((bucket) => {
          const data = summary[bucket.key]
          return (
            <Card key={bucket.key}>
              <CardHeader className='pb-2'>
                <CardTitle className={`text-sm font-medium ${bucket.color}`}>
                  {bucket.label}
                </CardTitle>
                <CardDescription>{bucket.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className='text-2xl font-bold'>
                  {formatCurrency(data.total)}
                </p>
                <p className='text-sm text-muted-foreground'>
                  {data.count} invoice{data.count !== 1 ? 's' : ''}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </>
  )
}
