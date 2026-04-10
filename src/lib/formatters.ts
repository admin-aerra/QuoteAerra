// ========================================
// QMaker Formatters
// ========================================
import { format, type DateArg } from 'date-fns'
import { getCurrencyLocale, getCurrencySymbol } from '@/lib/currency'

/**
 * Format a date string or timestamp
 */
export function formatDate(
  date: DateArg<Date> | undefined | null,
  formatStr: string = 'dd MMM yyyy'
): string {
  if (!date) return '—'
  try {
    return format(new Date(date), formatStr)
  } catch {
    return '—'
  }
}

/**
 * Format a date with time
 */
export function formatDateTime(date: DateArg<Date> | undefined | null): string {
  if (!date) return '—'
  try {
    return format(new Date(date), 'dd MMM yyyy, hh:mm a')
  } catch {
    return '—'
  }
}

/**
 * Format a relative date (e.g., "2 days ago")
 */
export function formatRelativeDate(
  date: DateArg<Date> | undefined | null
): string {
  if (!date) return '—'
  const now = new Date()
  const target = new Date(date)
  const diffMs = now.getTime() - target.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return '1 day ago'
  if (diffDays < 30) return `${diffDays} days ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  return `${Math.floor(diffDays / 365)} years ago`
}

/**
 * Format a number as currency.
 * Auto-detects the locale from the currency code for proper formatting.
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD'
): string {
  const locale = getCurrencyLocale(currency)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Get the currency symbol for a given currency code.
 */
export { getCurrencySymbol }

/**
 * Format a number with thousands separator
 */
export function formatNumber(
  value: number,
  decimals: number = 2,
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/**
 * Format a phone number (basic)
 */
export function formatPhone(phone: string): string {
  if (!phone) return '—'
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return phone
}

/**
 * Format a document number with prefix
 */
export function formatDocumentNumber(
  prefix: string,
  year: number,
  sequence: number,
  padding: number = 4
): string {
  const seq = String(sequence).padStart(padding, '0')
  return `${prefix}-${year}-${seq}`
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}...`
}
