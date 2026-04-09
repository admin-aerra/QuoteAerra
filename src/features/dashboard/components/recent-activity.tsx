import { FileText, Receipt } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/ui/status-badge'
import type { ActivityItem } from '../lib/dashboard-data'

interface RecentActivityProps {
  activities: ActivityItem[]
}

export function RecentActivity({ activities }: RecentActivityProps) {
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
                {activity.number} &middot; {formatDate(activity.createdAt)}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-3'>
            <StatusBadge status={activity.status} />
            <span className='text-sm font-medium'>
              {formatCurrency(activity.amount)}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
