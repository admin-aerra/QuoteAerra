import type { InvoiceStatus, Payment } from '@/lib/types'

/**
 * Determine the correct invoice status based on amount paid vs total.
 */
export function determineInvoiceStatus(
  total: number,
  amountPaid: number,
  currentStatus: InvoiceStatus,
  dueDate: string
): InvoiceStatus {
  if (amountPaid >= total) return 'paid'
  if (amountPaid > 0) return 'partial'

  const now = new Date()
  const due = new Date(dueDate)
  if (
    now > due &&
    currentStatus !== 'cancelled' &&
    currentStatus !== 'refunded'
  ) {
    return 'overdue'
  }

  return currentStatus
}

/**
 * Calculate remaining amount due.
 */
export function calculateAmountDue(total: number, amountPaid: number): number {
  return Math.max(0, Math.round((total - amountPaid) * 100) / 100)
}

/**
 * Generate mock payments for an invoice (until Supabase is connected).
 */
export function generateMockPayments(_invoiceId: string): Payment[] {
  return []
}
