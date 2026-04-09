// ========================================
// QMaker Document Number Generation
// ========================================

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
 * Get the next sequence number based on existing count.
 */
export function getNextSequence(
  currentCount: number,
  startNumber: number = 1
): number {
  return startNumber + currentCount
}
