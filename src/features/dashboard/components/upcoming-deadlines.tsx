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
import type { DeadlineItem } from '../lib/dashboard-data'

interface UpcomingDeadlinesProps {
  deadlines: DeadlineItem[]
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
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
          {deadlines.map((item) => (
            <div
              key={item.id}
              className='flex items-center justify-between rounded-lg border p-3'
            >
              <div>
                <div className='flex items-center gap-2'>
                  <span className='text-sm font-medium'>{item.number}</span>
                  <Badge
                    variant={item.type === 'invoice' ? 'default' : 'secondary'}
                    className='text-xs'
                  >
                    {item.type}
                  </Badge>
                </div>
                <p className='text-xs text-muted-foreground'>{item.client}</p>
              </div>
              <div className='text-right'>
                <p className='text-sm font-medium'>
                  {formatCurrency(item.amount)}
                </p>
                <p
                  className={`text-xs ${item.daysLeft <= 0 ? 'font-medium text-red-600' : item.daysLeft <= 7 ? 'text-orange-600' : 'text-muted-foreground'}`}
                >
                  {item.daysLeft <= 0
                    ? `${Math.abs(item.daysLeft)}d overdue`
                    : item.daysLeft === 0
                      ? 'Due today'
                      : `${item.daysLeft}d left`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
