// ========================================
// QMaker Document Number Generation
// ========================================
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { useSettings } from '@/features/settings/hooks/use-settings'

/**
 * Generate a document number with prefix, year, and sequence.
 * Example: QT-2026-0001, INV-2026-0042
 */
export function generateDocumentNumber(
  prefix: string,
  sequence: number,
  year?: number,
  padding: number = 4
): string {
  const y = year ?? new Date().getFullYear()
  const seq = String(sequence).padStart(padding, '0')
  return `${prefix}-${y}-${seq}`
}

/**
 * Extract the sequence number from a document number.
 * Example: QT-2026-0001 → 1
 */
export function parseDocumentSequence(docNumber: string): number | null {
  const match = docNumber.match(/-(\d+)$/)
  return match ? parseInt(match[1], 10) : null
}

/**
 * Hook to get the next available document number for quotations.
 * Fetches the current count and settings to generate the next sequential number.
 */
export function useNextQuotationNumber() {
  const { data: settings } = useSettings()

  return useQuery({
    queryKey: [
      'document-number',
      'quotation',
      settings?.quotation_start_number,
      settings?.quotation_prefix,
    ],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('quotations')
        .select('*', { count: 'exact', head: true })

      if (error) throw error

      const startNumber = settings?.quotation_start_number ?? 1
      const prefix = settings?.quotation_prefix ?? 'QT'
      const sequence = startNumber + (count ?? 0)
      const year = new Date().getFullYear()

      return generateDocumentNumber(prefix, sequence, year)
    },
    enabled: true,
    staleTime: 0, // Always refetch to get latest count
  })
}

/**
 * Hook to get the next available document number for invoices.
 * Fetches the current count and settings to generate the next sequential number.
 */
export function useNextInvoiceNumber() {
  const { data: settings } = useSettings()

  return useQuery({
    queryKey: [
      'document-number',
      'invoice',
      settings?.invoice_start_number,
      settings?.invoice_prefix,
    ],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('invoices')
        .select('*', { count: 'exact', head: true })

      if (error) throw error

      const startNumber = settings?.invoice_start_number ?? 1
      const prefix = settings?.invoice_prefix ?? 'INV'
      const sequence = startNumber + (count ?? 0)
      const year = new Date().getFullYear()

      return generateDocumentNumber(prefix, sequence, year)
    },
    enabled: true,
    staleTime: 0, // Always refetch to get latest count
  })
}
