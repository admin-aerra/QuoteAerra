import { DollarSign, FileText, AlertTriangle, Users } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface KPICardProps {
  title: string
  value: string
  subtitle: string
  icon: React.ReactNode
  trend?: number
}

function KPICard({ title, value, subtitle, icon, trend }: KPICardProps) {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className='text-2xl font-bold'>{value}</div>
        <p className='text-xs text-muted-foreground'>{subtitle}</p>
        {trend !== undefined && (
          <p
            className={`mt-1 text-xs font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}
          >
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% from previous period
          </p>
        )}
      </CardContent>
    </Card>
  )
}

interface KPICardsProps {
  totalRevenue: { current: number; trend: number }
  pendingQuotations: { count: number; totalValue: number }
  overdueInvoices: { count: number; totalValue: number }
  totalClients: number
}

export function DashboardKPICards({
  totalRevenue,
  pendingQuotations,
  overdueInvoices,
  totalClients,
}: KPICardsProps) {
  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      <KPICard
        title='Total Revenue'
        value={formatCurrency(totalRevenue.current)}
        subtitle='From paid invoices'
        icon={<DollarSign className='h-4 w-4 text-muted-foreground' />}
        trend={totalRevenue.trend}
      />
      <KPICard
        title='Pending Quotations'
        value={`${pendingQuotations.count}`}
        subtitle={
          formatCurrency(pendingQuotations.totalValue) + ' pending value'
        }
        icon={<FileText className='h-4 w-4 text-muted-foreground' />}
      />
      <KPICard
        title='Overdue Invoices'
        value={`${overdueInvoices.count}`}
        subtitle={formatCurrency(overdueInvoices.totalValue) + ' overdue'}
        icon={<AlertTriangle className='h-4 w-4 text-muted-foreground' />}
      />
      <KPICard
        title='Total Clients'
        value={`${totalClients}`}
        subtitle='Active client base'
        icon={<Users className='h-4 w-4 text-muted-foreground' />}
      />
    </div>
  )
}
