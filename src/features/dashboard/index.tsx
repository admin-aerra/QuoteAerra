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
import { clients } from '@/features/clients/data/mock-data'
import { invoices } from '@/features/invoices/data/mock-data'
import { quotations } from '@/features/quotations/data/mock-data'
import { DateRangeFilter } from './components/date-range-filter'
import { DashboardKPICards } from './components/kpi-cards'
import { QuickActions } from './components/quick-actions'
import { RecentActivity } from './components/recent-activity'
import { RevenueChart } from './components/revenue-chart'
import { StatusChart } from './components/status-chart'
import { TopClients } from './components/top-clients'
import { UpcomingDeadlines } from './components/upcoming-deadlines'
import {
  type DateRange,
  calculateDashboardKPIs,
  calculateMonthlyRevenue,
  calculateStatusDistribution,
  getRecentActivity,
  getTopClients,
  getUpcomingDeadlines,
} from './lib/dashboard-data'

export function Dashboard() {
  const [dateRange, setDateRange] = useState<DateRange>('30d')

  // Calculate real metrics from mock data
  const kpis = calculateDashboardKPIs(invoices, quotations, clients, dateRange)
  const monthlyRevenue = calculateMonthlyRevenue(invoices, 6)
  const statusDistribution = calculateStatusDistribution(invoices, quotations)
  const recentActivity = getRecentActivity(invoices, quotations, 10)
  const topClients = getTopClients(invoices, 5)
  const upcomingDeadlines = getUpcomingDeadlines(invoices, quotations, 5)

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        {/* Page Header */}
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Dashboard</h1>
          <p className='text-muted-foreground'>
            Overview of your business metrics and recent activity.
          </p>
        </div>

        {/* KPI Cards */}
        <DashboardKPICards
          totalRevenue={kpis.totalRevenue}
          pendingQuotations={kpis.pendingQuotations}
          overdueInvoices={kpis.overdueInvoices}
          totalClients={kpis.totalClients}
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
              <RevenueChart data={monthlyRevenue} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
              <CardDescription>Breakdown of document statuses</CardDescription>
            </CardHeader>
            <CardContent>
              <StatusChart data={statusDistribution} />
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
              <RecentActivity activities={recentActivity} />
            </CardContent>
          </Card>
          <TopClients clients={topClients} />
        </div>

        {/* Upcoming Deadlines + Quick Actions */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
          <UpcomingDeadlines deadlines={upcomingDeadlines} />
          <QuickActions />
        </div>
      </Main>
    </>
  )
}
