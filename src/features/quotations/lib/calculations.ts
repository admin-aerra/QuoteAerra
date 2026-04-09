// ========================================
// QMaker Quotation Calculations
// ========================================

export interface CalculationInput {
  lineItems: Array<{
    quantity: number
    unitPrice: number
    taxRate?: number
  }>
  discountType: 'percentage' | 'fixed' | null
  discountValue: number
  taxRate: number
}

export interface CalculationResult {
  subtotal: number
  discountAmount: number
  taxableAmount: number
  taxAmount: number
  total: number
  lineItemAmounts: number[]
}

/**
 * Calculate all quotation financials from inputs.
 */
export function calculateQuotation(input: CalculationInput): CalculationResult {
  // Line item amounts
  const lineItemAmounts = input.lineItems.map(
    (item) => item.quantity * item.unitPrice
  )
  const subtotal = lineItemAmounts.reduce((sum, amount) => sum + amount, 0)

  // Discount
  const discountAmount =
    input.discountType === 'percentage'
      ? subtotal * (input.discountValue / 100)
      : input.discountType === 'fixed'
        ? Math.min(input.discountValue, subtotal)
        : 0

  const taxableAmount = subtotal - discountAmount

  // Tax
  const taxAmount = taxableAmount * (input.taxRate / 100)

  // Total
  const total = taxableAmount + taxAmount

  return {
    subtotal: roundTo2(subtotal),
    discountAmount: roundTo2(discountAmount),
    taxableAmount: roundTo2(taxableAmount),
    taxAmount: roundTo2(taxAmount),
    total: roundTo2(total),
    lineItemAmounts: lineItemAmounts.map(roundTo2),
  }
}

/**
 * Calculate a single line item amount.
 */
export function calculateLineItemAmount(
  quantity: number,
  unitPrice: number
): number {
  return roundTo2(quantity * unitPrice)
}

/**
 * Calculate line item with its own tax rate.
 */
export function calculateLineItemWithTax(
  quantity: number,
  unitPrice: number,
  taxRate: number
): { amount: number; tax: number; total: number } {
  const amount = roundTo2(quantity * unitPrice)
  const tax = roundTo2(amount * (taxRate / 100))
  return { amount, tax, total: roundTo2(amount + tax) }
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100
}
