// ========================================
// Audit Log Hooks — Supabase + React Query
// ========================================
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'

export interface AuditLogEntry {
  id: string
  user_id: string
  user_name: string
  user_email: string
  entity_type: string
  entity_id: string
  entity_number: string | null
  action: string
  details: string | null
  ip_address: string | null
  created_at: string
}

export function useAuditLogs(options?: {
  page?: number
  pageSize?: number
  entityType?: string | null
  action?: string | null
  dateFrom?: string | null
  dateTo?: string | null
}) {
  const {
    page = 0,
    pageSize = 20,
    entityType,
    action,
    dateFrom,
    dateTo,
  } = options ?? {}

  return useQuery<{ data: AuditLogEntry[]; count: number }>({
    queryKey: [
      'audit-logs',
      { page, pageSize, entityType, action, dateFrom, dateTo },
    ],
    queryFn: async () => {
      let query = supabase.from('audit_logs').select('*', { count: 'exact' })

      if (entityType) {
        query = query.eq('entity_type', entityType)
      }
      if (action) {
        query = query.eq('action', action)
      }
      if (dateFrom) {
        query = query.gte('created_at', dateFrom)
      }
      if (dateTo) {
        query = query.lte('created_at', dateTo)
      }

      const from = page * pageSize
      const to = from + pageSize - 1

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error

      // Flatten details JSON and enrich with user info
      const flattened = (data ?? []).map((item: Record<string, unknown>) => {
        const detailsRaw = item.details as Record<string, unknown> | null
        const details = detailsRaw ? JSON.stringify(detailsRaw) : null

        return {
          ...item,
          user_name: 'You',
          user_email: '',
          details,
        }
      }) as unknown as AuditLogEntry[]

      return { data: flattened, count: count ?? 0 }
    },
  })
}
