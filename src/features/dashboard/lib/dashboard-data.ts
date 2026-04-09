import {
  isPast,
  isWithinInterval,
  subDays,
  startOfMonth,
  eachMonthOfInterval,
} from 'date-fns'
import type { Invoice, Quotation, Client } from '@/lib/types'

// --- Date Range Types ---
export type DateRange = '7d' | '30d' | '90d' | 'all'

export function getDateRangeDates(range: DateRange): {
  start: Date
  end: Date
} {
  const end = new Date()
  const start =
    range === 'all' ? new Date(2020, 0, 1) : subDays(end, parseInt(range))
  return { start, end }
}

// --- KPI Calculations ---
export interface DashboardKPIs {
  totalRevenue: { current: number; previous: number; trend: number }
  pendingQuotations: { count: number; totalValue: number }
  overdueInvoices: { count: number; totalValue: number }
  totalClients: number
}

export function calculateDashboardKPIs(
  invoices: Invoice[],
  quotations: Quotation[],
  clients: Client[],
  range: DateRange = '30d'
): DashboardKPIs {
  const { start, end } = getDateRangeDates(range)
  const prevStart = subDays(
    start,
    range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : 365
  )

  // Total Revenue (paid invoices in range)
  const currentPaid = invoices.filter(
    (inv) =>
      inv.status === 'paid' &&
      isWithinInterval(new Date(inv.issue_date), { start, end })
  )
  const previousPaid = invoices.filter(
    (inv) =>
      inv.status === 'paid' &&
      isWithinInterval(new Date(inv.issue_date), {
        start: prevStart,
        end: start,
      })
  )
  const currentRevenue = currentPaid.reduce((sum, inv) => sum + inv.total, 0)
  const previousRevenue = previousPaid.reduce((sum, inv) => sum + inv.total, 0)
  const revenueTrend =
    previousRevenue > 0
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
      : 0

  // Pending Quotations (sent, viewed, draft)
  const pending = quotations.filter((q) =>
    ['sent', 'viewed', 'draft'].includes(q.status)
  )
  const pendingValue = pending.reduce((sum, q) => sum + q.total, 0)

  // Overdue Invoices
  const overdue = invoices.filter(
    (inv) =>
      inv.status !== 'paid' &&
      inv.status !== 'cancelled' &&
      inv.status !== 'refunded' &&
      isPast(new Date(inv.due_date))
  )
  const overdueValue = overdue.reduce((sum, inv) => sum + inv.amount_due, 0)

  return {
    totalRevenue: {
      current: currentRevenue,
      previous: previousRevenue,
      trend: Math.round(revenueTrend * 10) / 10,
    },
    pendingQuotations: { count: pending.length, totalValue: pendingValue },
    overdueInvoices: { count: overdue.length, totalValue: overdueValue },
    totalClients: clients.length,
  }
}

// --- Revenue Chart Data ---
export interface MonthlyRevenue {
  month: string
  revenue: number
}

export function calculateMonthlyRevenue(
  invoices: Invoice[],
  months: number = 6
): MonthlyRevenue[] {
  const end = new Date()
  const start = startOfMonth(subDays(end, months * 30))
  const monthIntervals = eachMonthOfInterval({ start, end })

  return monthIntervals.map((monthDate) => {
    const monthEnd = new Date(monthDate)
    monthEnd.setMonth(monthEnd.getMonth() + 1)
    const monthInvoices = invoices.filter(
      (inv) =>
        inv.status === 'paid' &&
        new Date(inv.issue_date) >= monthDate &&
        new Date(inv.issue_date) < monthEnd
    )
    return {
      month: monthDate.toLocaleString('default', { month: 'short' }),
      revenue:
        Math.round(
          monthInvoices.reduce((sum, inv) => sum + inv.total, 0) * 100
        ) / 100,
    }
  })
}

// --- Status Distribution ---
export interface StatusDistribution {
  status: string
  count: number
  fill: string
}

export function calculateStatusDistribution(
  invoices: Invoice[],
  quotations: Quotation[]
): StatusDistribution[] {
  const statusCounts: Record<string, number> = {}

  invoices.forEach((inv) => {
    statusCounts[inv.status] = (statusCounts[inv.status] || 0) + 1
  })
  quotations.forEach((q) => {
    statusCounts[`q_${q.status}`] = (statusCounts[`q_${q.status}`] || 0) + 1
  })

  const colors: Record<string, string> = {
    paid: 'hsl(142 76% 36%)',
    draft: 'hsl(220 14% 96%)',
    sent: 'hsl(217 91% 60%)',
    partial: 'hsl(38 92% 50%)',
    overdue: 'hsl(0 84% 60%)',
    cancelled: 'hsl(0 0% 60%)',
    refunded: 'hsl(280 60% 60%)',
    q_accepted: 'hsl(142 76% 36%)',
    q_rejected: 'hsl(0 84% 60%)',
    q_pending: 'hsl(217 91% 60%)',
    q_sent: 'hsl(217 91% 60%)',
    q_viewed: 'hsl(262 83% 58%)',
    q_draft: 'hsl(220 14% 96%)',
    q_expired: 'hsl(0 84% 60%)',
    q_converted: 'hsl(142 76% 36%)',
  }

  return Object.entries(statusCounts).map(([status, count]) => ({
    status: status.replace('q_', ''),
    count,
    fill: colors[status] ?? 'hsl(220 14% 70%)',
  }))
}

// --- Recent Activity ---
export interface ActivityItem {
  id: string
  type: 'quotation' | 'invoice'
  number: string
  client: string
  amount: number
  status: string
  createdAt: string
}

export function getRecentActivity(
  invoices: Invoice[],
  quotations: Quotation[],
  limit: number = 10
): ActivityItem[] {
  const invoiceItems: ActivityItem[] = invoices.map((inv) => ({
    id: inv.id,
    type: 'invoice' as const,
    number: inv.number,
    client: inv.client_name,
    amount: inv.total,
    status: inv.status,
    createdAt: inv.created_at,
  }))

  const quotationItems: ActivityItem[] = quotations.map((q) => ({
    id: q.id,
    type: 'quotation' as const,
    number: q.number,
    client: q.client_name,
    amount: q.total,
    status: q.status,
    createdAt: q.created_at,
  }))

  return [...invoiceItems, ...quotationItems]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit)
}

// --- Top Clients ---
export interface TopClient {
  id: string
  name: string
  totalRevenue: number
  invoiceCount: number
}

export function getTopClients(
  invoices: Invoice[],
  limit: number = 5
): TopClient[] {
  const clientMap: Record<
    string,
    { name: string; revenue: number; count: number }
  > = {}

  invoices
    .filter((inv) => inv.status === 'paid')
    .forEach((inv) => {
      if (!clientMap[inv.client_id]) {
        clientMap[inv.client_id] = {
          name: inv.client_name,
          revenue: 0,
          count: 0,
        }
      }
      clientMap[inv.client_id].revenue += inv.total
      clientMap[inv.client_id].count++
    })

  return Object.entries(clientMap)
    .map(([id, data]) => ({
      id,
      name: data.name,
      totalRevenue: Math.round(data.revenue * 100) / 100,
      invoiceCount: data.count,
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, limit)
}

// --- Upcoming Deadlines ---
export interface DeadlineItem {
  id: string
  type: 'invoice' | 'quotation'
  number: string
  client: string
  dueDate: string
  amount: number
  daysLeft: number
}

export function getUpcomingDeadlines(
  invoices: Invoice[],
  quotations: Quotation[],
  limit: number = 5
): DeadlineItem[] {
  const now = new Date()
  const items: DeadlineItem[] = []

  // Upcoming invoice due dates (not paid, not cancelled)
  invoices
    .filter((inv) => !['paid', 'cancelled', 'refunded'].includes(inv.status))
    .forEach((inv) => {
      const due = new Date(inv.due_date)
      const daysLeft = Math.ceil(
        (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      )
      items.push({
        id: inv.id,
        type: 'invoice',
        number: inv.number,
        client: inv.client_name,
        dueDate: inv.due_date,
        amount: inv.amount_due,
        daysLeft,
      })
    })

  // Expiring quotations
  quotations
    .filter((q) => q.status === 'sent' || q.status === 'viewed')
    .forEach((q) => {
      const valid = new Date(q.valid_until)
      const daysLeft = Math.ceil(
        (valid.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      )
      items.push({
        id: q.id,
        type: 'quotation',
        number: q.number,
        client: q.client_name,
        dueDate: q.valid_until,
        amount: q.total,
        daysLeft,
      })
    })

  return items.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, limit)
}
