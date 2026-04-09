import { faker } from '@faker-js/faker'
import type { Quotation, QuotationItem } from '@/lib/types'

function generateLineItems(): QuotationItem[] {
  const count = faker.number.int({ min: 1, max: 5 })
  return Array.from({ length: count }, () => {
    const quantity = faker.number.float({ min: 1, max: 20, fractionDigits: 0 })
    const unitPrice = faker.number.float({
      min: 10,
      max: 5000,
      fractionDigits: 2,
    })
    const taxRate = faker.helpers.arrayElement([0, 5, 10, 15, 20])
    const amount = Math.round(quantity * unitPrice * 100) / 100
    return {
      id: faker.string.uuid(),
      description: faker.commerce.productName(),
      quantity,
      unit_price: unitPrice,
      tax_rate: taxRate,
      amount,
    }
  })
}

export function generateQuotations(count: number = 150): Quotation[] {
  const statuses: Quotation['status'][] = [
    'draft',
    'sent',
    'viewed',
    'accepted',
    'rejected',
    'expired',
    'converted',
  ]

  return Array.from({ length: count }, () => {
    const lineItems = generateLineItems()
    const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0)
    const discountType = faker.helpers.arrayElement([
      'percentage',
      'fixed',
      null,
    ])
    const discountValue =
      discountType === 'percentage'
        ? faker.number.int({ min: 0, max: 30 })
        : discountType === 'fixed'
          ? faker.number.float({ min: 0, max: 500, fractionDigits: 2 })
          : 0
    const discountAmount =
      discountType === 'percentage'
        ? subtotal * (discountValue / 100)
        : discountType === 'fixed'
          ? Math.min(discountValue, subtotal)
          : 0
    const taxRate = faker.helpers.arrayElement([0, 5, 10, 15, 20])
    const taxableAmount = subtotal - discountAmount
    const taxAmount = Math.round(taxableAmount * (taxRate / 100) * 100) / 100
    const total = Math.round((taxableAmount + taxAmount) * 100) / 100

    const status = faker.helpers.arrayElement(statuses)
    const issueDate = faker.date.past({ years: 1 })
    const validUntil = new Date(issueDate)
    validUntil.setDate(
      validUntil.getDate() + faker.number.int({ min: 14, max: 60 })
    )

    return {
      id: faker.string.uuid(),
      number: `QT-${issueDate.getFullYear()}-${String(faker.number.int({ min: 1, max: 9999 })).padStart(4, '0')}`,
      client_id: faker.string.uuid(),
      client_name: faker.person.fullName(),
      client_email: faker.internet.email(),
      client_address: faker.location.streetAddress(),
      issue_date: issueDate.toISOString(),
      valid_until: validUntil.toISOString(),
      subtotal,
      discount_type: discountType as 'percentage' | 'fixed' | null,
      discount_value: discountValue,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      total,
      currency: 'USD',
      status,
      line_items: lineItems,
      notes: faker.lorem.sentence(),
      terms_and_conditions: faker.lorem.paragraph(),
      share_token: faker.helpers.maybe(() => faker.string.uuid(), {
        probability: 0.6,
      }),
      sent_at:
        status !== 'draft' ? faker.date.recent().toISOString() : undefined,
      viewed_at: ['viewed', 'accepted', 'rejected'].includes(status)
        ? faker.date.recent().toISOString()
        : undefined,
      accepted_at:
        status === 'accepted' ? faker.date.recent().toISOString() : undefined,
      rejected_at:
        status === 'rejected' ? faker.date.recent().toISOString() : undefined,
      version: 1,
      created_at: issueDate.toISOString(),
      updated_at: faker.date.recent().toISOString(),
    }
  })
}

export const quotations = generateQuotations(150)
