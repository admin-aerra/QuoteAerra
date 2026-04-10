// ========================================
// PDF Download with Audit Logging
// ========================================
import { logAudit } from '@/lib/audit-logger'
import type { Json } from '@/lib/supabase/database.types'

/**
 * Download a PDF document and log an audit entry.
 * @param blob - The PDF blob to download
 * @param filename - The filename to use for the download
 * @param entityType - The type of entity being downloaded
 * @param entityId - The ID of the entity
 * @param entityNumber - Optional document number (e.g. "QT-2026-0001")
 */
export async function downloadPdfWithAudit(
  blob: Blob,
  filename: string,
  entityType: 'quotation' | 'invoice' | 'credit_note' | 'payment_receipt',
  entityId: string,
  entityNumber?: string
) {
  // Trigger browser download
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  // Log audit entry
  await logAudit({
    entityType,
    entityId,
    entityNumber,
    action: 'downloaded',
    details: { filename } as Json,
  })
}
