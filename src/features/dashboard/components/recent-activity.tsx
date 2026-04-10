import { FileText, Receipt } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/ui/status-badge'

interface ActivityItem {
  id: string
  type: 'quotation' | 'invoice'
  number: string
  client: string
  amount: number
  status: string
  created_at: string
}

interface RecentActivityProps {
  activities: ActivityItem[]
  currency: string
  isLoading?: boolean
}

export function RecentActivity({
  activities,
  currency,
  isLoading,
}: RecentActivityProps) {
  if (isLoading) {
    return (
      <div className='space-y-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className='h-12 w-full' />
        ))}
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className='flex h-32 items-center justify-center text-sm text-muted-foreground'>
        No recent activity
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {activities.map((activity) => (
        <div
          key={activity.id}
          className='flex items-center justify-between gap-4'
        >
          <div className='flex items-center gap-3'>
            <Avatar className='h-9 w-9'>
              <AvatarFallback className='bg-muted'>
                {activity.type === 'quotation' ? (
                  <FileText className='h-4 w-4 text-muted-foreground' />
                ) : (
                  <Receipt className='h-4 w-4 text-muted-foreground' />
                )}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className='text-sm leading-none font-medium'>
                {activity.client}
              </p>
              <p className='text-xs text-muted-foreground'>
                {activity.number} &middot; {formatDate(activity.created_at)}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-3'>
            <StatusBadge status={activity.status} />
            <span className='text-sm font-medium'>
              {formatCurrency(activity.amount, currency)}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
