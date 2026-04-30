// ========================================
// Dashboard Hooks — Supabase Real Metrics
// ========================================
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'

// --- KPI Cards ---

type KPIResult = {
  totalRevenue: number
  pendingQuotations: number
  pendingQuotationsValue: number
  overdueInvoices: number
  totalClients: number
}

export function useDashboardKPIs(dateRange?: { from: string; to: string }) {
  return useQuery<KPIResult>({
    queryKey: ['dashboard-kpis', dateRange],
    queryFn: async () => {
      const dateFilter = dateRange
        ? { gte: dateRange.from, lte: dateRange.to }
        : {}

      // Total revenue (paid invoices)
      let revenueQuery = supabase
        .from('invoices')
        .select('total', { count: 'exact' })
        .eq('status', 'paid')

      if (Object.keys(dateFilter).length > 0) {
        revenueQuery = revenueQuery.gte('issue_date', dateFilter.gte ?? '')
        revenueQuery = revenueQuery.lte('issue_date', dateFilter.lte ?? '')
      }

      const { data: revenueData, error: revenueError } = await revenueQuery

      if (revenueError) throw revenueError
      const totalRevenue =
        revenueData?.reduce((sum, inv) => sum + Number(inv.total), 0) ?? 0

      // Pending quotations
      const { count: pendingQuotations } = await supabase
        .from('quotations')
        .select('*', { count: 'exact', head: true })
        .in('status', ['draft', 'sent', 'viewed'])

      // Pending quotations value
      const { data: pendingQtData } = await supabase
        .from('quotations')
        .select('total')
        .in('status', ['draft', 'sent', 'viewed'])

      const pendingQuotationsValue =
        pendingQtData?.reduce((sum, qt) => sum + Number(qt.total), 0) ?? 0

      // Overdue invoices
      const { count: overdueInvoices } = await supabase
        .from('invoices')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'overdue')

      // Total clients
      const { count: totalClients } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')

      return {
        totalRevenue,
        pendingQuotations: pendingQuotations ?? 0,
        pendingQuotationsValue,
        overdueInvoices: overdueInvoices ?? 0,
        totalClients: totalClients ?? 0,
      }
    },
  })
}

// --- Revenue Chart (Monthly) ---

type RevenueChartResult = Array<{ month: string; revenue: number }>

export function useRevenueChart(months: number = 12) {
  return useQuery<RevenueChartResult>({
    queryKey: ['dashboard-revenue-chart', months],
    queryFn: async () => {
      const startDate = new Date()
      startDate.setMonth(startDate.getMonth() - months)

      const { data, error } = await supabase
        .from('invoices')
        .select('total, issue_date')
        .eq('status', 'paid')
        .gte('issue_date', startDate.toISOString().split('T')[0])
        .order('issue_date', { ascending: true })

      if (error) throw error

      // Group by month
      const monthlyMap = new Map<string, number>()
      data?.forEach((inv) => {
        const month = inv.issue_date.slice(0, 7) // YYYY-MM
        monthlyMap.set(month, (monthlyMap.get(month) ?? 0) + Number(inv.total))
      })

      const result = Array.from(monthlyMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, revenue]) => ({ month, revenue }))

      return result
    },
  })
}

// --- Status Distribution ---

type StatusDistributionResult = Array<{ status: string; count: number }>

export function useStatusDistribution() {
  return useQuery<StatusDistributionResult>({
    queryKey: ['dashboard-status-distribution'],
    queryFn: async () => {
      // Quotation statuses
      const { data: qtData, error: qtError } = await supabase
        .from('quotations')
        .select('status')

      if (qtError) throw qtError

      // Invoice statuses
      const { data: invData, error: invError } = await supabase
        .from('invoices')
        .select('status')

      if (invError) throw invError

      // Count by status
      const statusCounts = new Map<string, number>()
      ;[...(qtData ?? []), ...(invData ?? [])].forEach((item) => {
        statusCounts.set(item.status, (statusCounts.get(item.status) ?? 0) + 1)
      })

      return Array.from(statusCounts.entries()).map(([status, count]) => ({
        status,
        count,
      }))
    },
  })
}

// --- Recent Activity ---

type RecentActivityResult = Array<{
  id: string
  number: string
  client_name: string
  total: number
  status: string
  created_at: string
  type: 'quotation' | 'invoice'
}>

export function useRecentActivity(limit: number = 10) {
  return useQuery<RecentActivityResult>({
    queryKey: ['dashboard-recent-activity', limit],
    queryFn: async () => {
      const { data: qtData, error: qtError } = await supabase
        .from('quotations')
        .select('id, number, client_name, total, status, created_at')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (qtError) throw qtError

      const { data: invData, error: invError } = await supabase
        .from('invoices')
        .select('id, number, client_name, total, status, created_at')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (invError) throw invError

      const combined: RecentActivityResult = [
        ...(qtData ?? []).map((q) => ({
          ...q,
          total: Number(q.total),
          created_at: q.created_at || '',
          type: 'quotation' as const,
        })),
        ...(invData ?? []).map((i) => ({
          ...i,
          total: Number(i.total),
          created_at: i.created_at || '',
          type: 'invoice' as const,
        })),
      ]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        .slice(0, limit)

      return combined
    },
  })
}

// --- Top Clients ---

type TopClientsResult = Array<{
  id: string
  name: string
  totalRevenue: number
  invoiceCount: number
}>

export function useTopClients(limit: number = 10) {
  return useQuery<TopClientsResult>({
    queryKey: ['dashboard-top-clients', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('client_id, client_name, total')
        .eq('status', 'paid')

      if (error) throw error

      // Aggregate by client
      const clientMap = new Map<
        string,
        { id: string; name: string; totalRevenue: number; invoiceCount: number }
      >()

      data?.forEach((inv) => {
        const clientId = inv.client_id ?? 'unknown'
        const existing = clientMap.get(clientId) ?? {
          id: clientId,
          name: inv.client_name,
          totalRevenue: 0,
          invoiceCount: 0,
        }
        existing.totalRevenue += Number(inv.total)
        existing.invoiceCount += 1
        clientMap.set(clientId, existing)
      })

      return Array.from(clientMap.values())
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, limit)
    },
  })
}

// --- Upcoming Deadlines ---

type UpcomingDeadlinesResult = {
  invoices: Array<{
    id: string
    number: string
    client_name: string
    total: number
    due_date: string
  }>
  quotations: Array<{
    id: string
    number: string
    client_name: string
    total: number
    valid_until: string
  }>
}

export function useUpcomingDeadlines(daysAhead: number = 30) {
  return useQuery<UpcomingDeadlinesResult>({
    queryKey: ['dashboard-upcoming-deadlines', daysAhead],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]
      const futureDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0]

      // Invoices due soon
      const { data: invoices } = await supabase
        .from('invoices')
        .select('id, number, client_name, total, due_date')
        .gte('due_date', today)
        .lte('due_date', futureDate)
        .not('status', 'eq', 'paid')
        .order('due_date', { ascending: true })
        .limit(5)

      // Quotations expiring soon
      const { data: quotations } = await supabase
        .from('quotations')
        .select('id, number, client_name, total, valid_until')
        .gte('valid_until', today)
        .lte('valid_until', futureDate)
        .not('status', 'eq', 'accepted')
        .not('status', 'eq', 'rejected')
        .order('valid_until', { ascending: true })
        .limit(5)

      return {
        invoices: (invoices ?? []) as UpcomingDeadlinesResult['invoices'],
        quotations: (quotations ?? []) as UpcomingDeadlinesResult['quotations'],
      }
    },
  })
}
