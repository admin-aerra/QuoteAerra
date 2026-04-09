// ========================================
// Audit Log Hooks — Supabase + React Query
// ========================================
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'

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

  return useQuery({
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
      return { data, count: count ?? 0 }
    },
  })
}
