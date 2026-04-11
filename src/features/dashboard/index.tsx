import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { useSettings } from '@/features/settings/hooks/use-settings'
import { DateRangeFilter } from './components/date-range-filter'
import { DashboardKPICards } from './components/kpi-cards'
import { QuickActions } from './components/quick-actions'
import { RecentActivity } from './components/recent-activity'
import { RevenueChart } from './components/revenue-chart'
import { StatusChart } from './components/status-chart'
import { TopClients } from './components/top-clients'
import { UpcomingDeadlines } from './components/upcoming-deadlines'
import {
  useDashboardKPIs,
  useRevenueChart,
  useStatusDistribution,
  useRecentActivity,
  useTopClients,
  useUpcomingDeadlines,
} from './hooks/use-dashboard'
import { type DateRange } from './lib/dashboard-data'

export function Dashboard() {
  const [dateRange, setDateRange] = useState<DateRange>('30d')
  const { data: settings } = useSettings()
  const currency = settings?.default_currency ?? 'USD'

  // Convert date range to date object filter
  const getDateRange = () => {
    const now = new Date()
    let from: Date
    switch (dateRange) {
      case '7d':
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '30d':
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case '90d':
        from = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      default:
        return undefined
    }
    return {
      from: from.toISOString().split('T')[0],
      to: now.toISOString().split('T')[0],
    }
  }

  const dateFilter = dateRange === 'all' ? undefined : getDateRange()

  // Fetch real metrics from Supabase
  const { data: kpis, isLoading: kpisLoading } = useDashboardKPIs(dateFilter)
  const { data: monthlyRevenue, isLoading: revenueLoading } = useRevenueChart(6)
  const { data: statusDistribution, isLoading: statusLoading } =
    useStatusDistribution()
  const { data: recentActivity, isLoading: activityLoading } =
    useRecentActivity(10)
  const { data: topClients, isLoading: topClientsLoading } = useTopClients(5)
  const { data: upcomingDeadlines, isLoading: deadlinesLoading } =
    useUpcomingDeadlines(30)

  const isLoading =
    kpisLoading ||
    revenueLoading ||
    statusLoading ||
    activityLoading ||
    topClientsLoading ||
    deadlinesLoading

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        {/* Page Header with Date Range Filter */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Dashboard</h1>
            <p className='text-muted-foreground'>
              Overview of your business metrics and recent activity.
            </p>
          </div>
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
        </div>

        {/* KPI Cards */}
        <DashboardKPICards
          totalRevenue={kpis?.totalRevenue ?? 0}
          pendingQuotations={kpis?.pendingQuotations ?? 0}
          overdueInvoices={kpis?.overdueInvoices ?? 0}
          totalClients={kpis?.totalClients ?? 0}
          currency={currency}
          isLoading={isLoading}
        />

        {/* Charts Row */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <Card>
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>
                Monthly revenue from paid invoices (last 6 months)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RevenueChart
                data={monthlyRevenue ?? []}
                currency={currency}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
              <CardDescription>Breakdown of document statuses</CardDescription>
            </CardHeader>
            <CardContent>
              <StatusChart
                data={statusDistribution ?? []}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
        </div>

        {/* Activity + Top Clients */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest quotations and invoices</CardDescription>
            </CardHeader>
            <CardContent>
              <RecentActivity
                activities={
                  recentActivity?.map((a) => ({
                    id: a.id,
                    type: a.type,
                    number: a.number,
                    client: a.client_name,
                    amount: Number(a.total),
                    status: a.status,
                    created_at: a.created_at,
                  })) ?? []
                }
                currency={currency}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
          <TopClients
            clients={topClients ?? []}
            currency={currency}
            isLoading={isLoading}
          />
        </div>

        {/* Upcoming Deadlines + Quick Actions */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <UpcomingDeadlines
            deadlines={
              upcomingDeadlines
                ? [
                    ...upcomingDeadlines.quotations.map((q) => ({
                      type: 'quotation' as const,
                      number: q.number,
                      client: q.client_name,
                      amount: Number(q.total),
                      dueDate: q.valid_until,
                    })),
                    ...upcomingDeadlines.invoices.map((i) => ({
                      type: 'invoice' as const,
                      number: i.number,
                      client: i.client_name,
                      amount: Number(i.total),
                      dueDate: i.due_date,
                    })),
                  ]
                : []
            }
            isLoading={isLoading}
            currency={currency}
          />
          <QuickActions />
        </div>
      </Main>
    </>
  )
}
