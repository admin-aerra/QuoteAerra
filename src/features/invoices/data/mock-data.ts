import { faker } from '@faker-js/faker'
import type { Invoice, InvoiceItem } from '@/lib/types'

function generateLineItems(): InvoiceItem[] {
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

export function generateInvoices(count: number = 150): Invoice[] {
  const statuses: Invoice['status'][] = [
    'draft',
    'sent',
    'paid',
    'partial',
    'overdue',
    'cancelled',
    'refunded',
  ]
  const weights = [10, 15, 35, 10, 15, 10, 5] // weighted distribution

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

    const status = faker.helpers.weightedArrayElement(
      statuses.map((s, i) => ({ value: s, weight: weights[i] }))
    )

    const issueDate = faker.date.past({ years: 1 })
    const dueDate = new Date(issueDate)
    dueDate.setDate(dueDate.getDate() + faker.number.int({ min: 14, max: 60 }))

    const amountPaid =
      status === 'paid'
        ? total
        : status === 'partial'
          ? Math.round(
              total *
                faker.number.float({ min: 0.1, max: 0.9, fractionDigits: 2 }) *
                100
            ) / 100
          : status === 'refunded'
            ? total
            : 0

    const isOverdue =
      status !== 'paid' &&
      status !== 'cancelled' &&
      status !== 'refunded' &&
      new Date(dueDate) < new Date()
    const finalStatus = isOverdue ? 'overdue' : status

    return {
      id: faker.string.uuid(),
      number: `INV-${issueDate.getFullYear()}-${String(faker.number.int({ min: 1, max: 9999 })).padStart(4, '0')}`,
      client_id: faker.string.uuid(),
      client_name: faker.person.fullName(),
      client_email: faker.internet.email(),
      client_address: faker.location.streetAddress(),
      issue_date: issueDate.toISOString(),
      due_date: dueDate.toISOString(),
      subtotal,
      discount_type: discountType as 'percentage' | 'fixed' | null,
      discount_value: discountValue,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      total,
      amount_paid: amountPaid,
      amount_due: Math.round((total - amountPaid) * 100) / 100,
      currency: 'USD',
      status: finalStatus,
      line_items: lineItems,
      notes: faker.lorem.sentence(),
      terms_and_conditions: faker.lorem.paragraph(),
      share_token: faker.helpers.maybe(() => faker.string.uuid(), {
        probability: 0.6,
      }),
      sent_at:
        finalStatus !== 'draft' ? faker.date.recent().toISOString() : undefined,
      paid_at:
        finalStatus === 'paid' ? faker.date.recent().toISOString() : undefined,
      created_at: issueDate.toISOString(),
      updated_at: faker.date.recent().toISOString(),
    }
  })
}

export const invoices = generateInvoices(150)
