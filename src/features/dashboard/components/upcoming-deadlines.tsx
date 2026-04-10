import { CalendarDays, Clock } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface DeadlineItem {
  type: 'quotation' | 'invoice'
  number: string
  client: string
  amount: number
  dueDate: string
}

interface UpcomingDeadlinesProps {
  deadlines: DeadlineItem[]
  currency?: string
  isLoading?: boolean
}

export function UpcomingDeadlines({
  deadlines,
  currency = 'USD',
  isLoading,
}: UpcomingDeadlinesProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className='h-5 w-40' />
          <Skeleton className='mt-1 h-3 w-48' />
        </CardHeader>
        <CardContent>
          <div className='space-y-3'>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className='h-14 w-full' />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (deadlines.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <CalendarDays className='h-5 w-5' />
            Upcoming Deadlines
          </CardTitle>
          <CardDescription>No upcoming deadlines.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const getDaysLeft = (dueDate: string) => {
    const now = new Date()
    const due = new Date(dueDate)
    const diff = Math.ceil(
      (due.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
    )
    return diff
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Clock className='h-5 w-5' />
          Upcoming Deadlines
        </CardTitle>
        <CardDescription>
          Invoices due soon and quotations expiring.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-3'>
          {deadlines.map((item, idx) => {
            const daysLeft = getDaysLeft(item.dueDate)
            return (
              <div
                key={idx}
                className='flex items-center justify-between rounded-lg border p-3'
              >
                <div>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm font-medium'>{item.number}</span>
                    <Badge
                      variant={
                        item.type === 'invoice' ? 'default' : 'secondary'
                      }
                      className='text-xs'
                    >
                      {item.type}
                    </Badge>
                  </div>
                  <p className='text-xs text-muted-foreground'>{item.client}</p>
                </div>
                <div className='text-right'>
                  <p className='text-sm font-medium'>
                    {formatCurrency(item.amount, currency)}
                  </p>
                  <p
                    className={`text-xs ${daysLeft <= 0 ? 'font-medium text-red-600' : daysLeft <= 7 ? 'text-orange-600' : 'text-muted-foreground'}`}
                  >
                    {daysLeft <= 0
                      ? `${Math.abs(daysLeft)}d overdue`
                      : daysLeft === 0
                        ? 'Due today'
                        : `${daysLeft}d left`}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
