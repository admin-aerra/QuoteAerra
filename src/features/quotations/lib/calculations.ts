// ========================================
/**
 * Aerra Quotation Calculations
 */
// ========================================

export interface PricingItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  taxRate?: number
  isOptional: boolean
  billingType: 'one-time' | 'milestone' | 'monthly' | 'quarterly' | 'annual'
  category?: string
}

export interface PricingCalculationInput {
  items: PricingItem[]
  discountType: 'percentage' | 'fixed' | null
  discountValue: number
  documentTaxRate: number // Global tax rate
}

export interface PricingSummary {
  subtotal: number
  discountAmount: number
  taxAmount: number
  oneTimeTotal: number
  milestoneTotal: number
  monthlyTotal: number
  quarterlyTotal: number
  annualTotal: number
  optionalTotal: number
  grandTotal: number // Sum of all required items after discount and tax
}

/**
 * Enhanced calculation for professional IT quotations.
 * Separates One-time, Milestone, Monthly, Quarterly, and Annual items.
 */
export function calculatePricingSummary(
  input: PricingCalculationInput
): PricingSummary {
  const { items, discountType, discountValue, documentTaxRate } = input

  // Separate required and optional items
  const requiredItems = items.filter((item) => !item.isOptional)
  const optionalItems = items.filter((item) => item.isOptional)

  // Subtotal for required items (using 4 decimals for precision)
  const subtotal = requiredItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  )

  // Discount (only applies to required subtotal)
  const discountAmount =
    discountType === 'percentage'
      ? subtotal * (discountValue / 100)
      : discountType === 'fixed'
        ? Math.min(discountValue, subtotal)
        : 0

  const taxableAmount = subtotal - discountAmount

  // Tax calculation
  const taxAmount = taxableAmount * (documentTaxRate / 100)

  // Split by billing type (Required items)
  const requiredOneTime = requiredItems
    .filter((item) => item.billingType === 'one-time')
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const requiredMilestone = requiredItems
    .filter((item) => item.billingType === 'milestone')
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const requiredMonthly = requiredItems
    .filter((item) => item.billingType === 'monthly')
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const requiredQuarterly = requiredItems
    .filter((item) => item.billingType === 'quarterly')
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const requiredAnnual = requiredItems
    .filter((item) => item.billingType === 'annual')
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  // Optional Total (reference only)
  const optionalTotal = optionalItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  )

  // Total One-time after discount/tax (proportional application or just total)
  const grandTotal = taxableAmount + taxAmount

  // Final rounding to 2 decimals for display/storage of totals
  // But we use higher precision for intermediate values above
  return {
    subtotal: roundTo(subtotal, 2),
    discountAmount: roundTo(discountAmount, 2),
    taxAmount: roundTo(taxAmount, 2),
    oneTimeTotal: roundTo(requiredOneTime, 2),
    milestoneTotal: roundTo(requiredMilestone, 2),
    monthlyTotal: roundTo(requiredMonthly, 2),
    quarterlyTotal: roundTo(requiredQuarterly, 2),
    annualTotal: roundTo(requiredAnnual, 2),
    optionalTotal: roundTo(optionalTotal, 2),
    grandTotal: roundTo(grandTotal, 2),
  }
}

/**
 * Legacy support / Simple calculation
 */
export function calculateQuotation(input: {
  lineItems: Array<{ quantity: number; unitPrice: number }>
  discountType: 'percentage' | 'fixed' | null
  discountValue: number
  taxRate: number
}): {
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
} {
  const subtotal = input.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  )
  const discountAmount =
    input.discountType === 'percentage'
      ? subtotal * (input.discountValue / 100)
      : input.discountValue
  const taxableAmount = subtotal - discountAmount
  const taxAmount = taxableAmount * (input.taxRate / 100)

  return {
    subtotal: roundTo(subtotal, 2),
    discountAmount: roundTo(discountAmount, 2),
    taxAmount: roundTo(taxAmount, 2),
    total: roundTo(taxableAmount + taxAmount, 2),
  }
}

export function calculateLineItemAmount(
  quantity: number,
  unitPrice: number
): number {
  // Use 4 decimals for line item amounts to avoid cumulative rounding errors
  return roundTo(quantity * unitPrice, 4)
}

// ========================================
// Payment Schedule (Billing block)
// ========================================

export interface PaymentMilestone {
  id: string
  label: string
  percentage: number
  /** null = auto-derived from percentage × base total */
  amountOverride: number | null
}

export interface PaymentScheduleRow extends PaymentMilestone {
  amount: number
  isOverride: boolean
}

export interface PaymentScheduleSummary {
  rows: PaymentScheduleRow[]
  totalPercentage: number
  totalAmount: number
  isBalanced: boolean
}

/**
 * Resolves a milestone amount: manual override wins, otherwise
 * percentage × grand total (incl. tax), rounded to 2 decimals.
 */
export function resolveMilestoneAmount(
  milestone: Pick<PaymentMilestone, 'percentage' | 'amountOverride'>,
  baseTotal: number
): { amount: number; isOverride: boolean } {
  if (
    milestone.amountOverride !== null &&
    milestone.amountOverride !== undefined &&
    !Number.isNaN(milestone.amountOverride)
  ) {
    return { amount: roundTo(milestone.amountOverride, 2), isOverride: true }
  }
  const pct = Number.isFinite(milestone.percentage) ? milestone.percentage : 0
  return { amount: roundTo((pct / 100) * baseTotal, 2), isOverride: false }
}

/**
 * Computes the full payment schedule table against a base total
 * (pricing grand total including tax).
 */
export function calculatePaymentSchedule(
  milestones: PaymentMilestone[],
  baseTotal: number
): PaymentScheduleSummary {
  const rows: PaymentScheduleRow[] = milestones.map((m) => {
    const { amount, isOverride } = resolveMilestoneAmount(m, baseTotal)
    return { ...m, amount, isOverride }
  })

  const totalPercentage = roundTo(
    rows.reduce(
      (sum, r) => sum + (Number.isFinite(r.percentage) ? r.percentage : 0),
      0
    ),
    2
  )
  const totalAmount = roundTo(
    rows.reduce((sum, r) => sum + r.amount, 0),
    2
  )

  return {
    rows,
    totalPercentage,
    totalAmount,
    isBalanced: Math.abs(totalPercentage - 100) < 0.01,
  }
}

/**
 * Robust rounding function
 */
function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals)
  return Math.round((value + Number.EPSILON) * factor) / factor
}
