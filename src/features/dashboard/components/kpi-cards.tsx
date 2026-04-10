import { Wallet, FileText, AlertTriangle, Users } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface KPICardProps {
  title: string
  value: string
  subtitle: string
  icon: React.ReactNode
}

function KPICard({ title, value, subtitle, icon }: KPICardProps) {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className='text-2xl font-bold'>{value}</div>
        <p className='text-xs text-muted-foreground'>{subtitle}</p>
      </CardContent>
    </Card>
  )
}

interface KPICardSkeletonProps {
  isLoading: boolean
  children: React.ReactNode
}

function KPICardSkeleton({ isLoading, children }: KPICardSkeletonProps) {
  if (!isLoading) return <>{children}</>
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <Skeleton className='h-4 w-24' />
        <Skeleton className='h-4 w-4 rounded' />
      </CardHeader>
      <CardContent>
        <Skeleton className='h-8 w-20' />
        <Skeleton className='mt-1 h-3 w-32' />
      </CardContent>
    </Card>
  )
}

interface KPICardsProps {
  totalRevenue: number
  pendingQuotations: number
  overdueInvoices: number
  totalClients: number
  currency?: string
  isLoading?: boolean
}

export function DashboardKPICards({
  totalRevenue,
  pendingQuotations,
  overdueInvoices,
  totalClients,
  currency = 'USD',
  isLoading = false,
}: KPICardsProps) {
  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      <KPICardSkeleton isLoading={isLoading}>
        <KPICard
          title='Total Revenue'
          value={formatCurrency(totalRevenue, currency)}
          subtitle='From paid invoices'
          icon={<Wallet className='h-4 w-4 text-muted-foreground' />}
        />
      </KPICardSkeleton>
      <KPICardSkeleton isLoading={isLoading}>
        <KPICard
          title='Pending Quotations'
          value={`${pendingQuotations}`}
          subtitle='Draft, sent, or viewed'
          icon={<FileText className='h-4 w-4 text-muted-foreground' />}
        />
      </KPICardSkeleton>
      <KPICardSkeleton isLoading={isLoading}>
        <KPICard
          title='Overdue Invoices'
          value={`${overdueInvoices}`}
          subtitle='Past due date'
          icon={<AlertTriangle className='h-4 w-4 text-muted-foreground' />}
        />
      </KPICardSkeleton>
      <KPICardSkeleton isLoading={isLoading}>
        <KPICard
          title='Total Clients'
          value={`${totalClients}`}
          subtitle='Active client base'
          icon={<Users className='h-4 w-4 text-muted-foreground' />}
        />
      </KPICardSkeleton>
    </div>
  )
}
