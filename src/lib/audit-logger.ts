// ========================================
// Audit Logging Utility
// ========================================
import type { Json } from '@/lib/supabase/database.types'
import { supabase } from '@/lib/supabase/client'

export interface AuditEntry {
  entityType: string
  entityId: string
  entityNumber?: string
  action: string
  details?: Record<string, unknown>
  ipAddress?: string
}

export async function logAudit(entry: AuditEntry) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  return supabase.from('audit_logs').insert({
    user_id: user.id,
    entity_type: entry.entityType,
    entity_id: entry.entityId,
    entity_number: entry.entityNumber ?? null,
    action: entry.action,
    details: (entry.details as Json) ?? null,
    ip_address: entry.ipAddress ?? null,
  })
}
