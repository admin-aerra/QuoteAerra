import { faker } from '@faker-js/faker'
import type { RecurringInvoice, InvoiceItem } from '@/lib/types'

function generateLineItems(): InvoiceItem[] {
  const count = faker.number.int({ min: 1, max: 3 })
  return Array.from({ length: count }, () => {
    const quantity = faker.number.int({ min: 1, max: 10 })
    const unitPrice = faker.number.float({
      min: 50,
      max: 2000,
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

export function generateRecurringInvoices(
  count: number = 50
): RecurringInvoice[] {
  const frequencies: RecurringInvoice['frequency'][] = [
    'weekly',
    'monthly',
    'quarterly',
    'yearly',
  ]
  const statuses: RecurringInvoice['status'][] = [
    'active',
    'paused',
    'completed',
  ]
  const weights = [60, 25, 15]

  return Array.from({ length: count }, () => {
    const lineItems = generateLineItems()
    const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0)
    const taxRate = faker.helpers.arrayElement([0, 5, 10, 15, 20])
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100
    const total = Math.round((subtotal + taxAmount) * 100) / 100

    const frequency = faker.helpers.arrayElement(frequencies)
    const status = faker.helpers.weightedArrayElement(
      statuses.map((s, i) => ({ value: s, weight: weights[i] }))
    )

    const startDate = faker.date.past({ years: 1 })
    const nextDueDate = new Date(startDate)

    // Calculate next due based on frequency
    switch (frequency) {
      case 'weekly':
        nextDueDate.setDate(
          nextDueDate.getDate() + 7 * faker.number.int({ min: 0, max: 52 })
        )
        break
      case 'monthly':
        nextDueDate.setMonth(
          nextDueDate.getMonth() + faker.number.int({ min: 0, max: 12 })
        )
        break
      case 'quarterly':
        nextDueDate.setMonth(
          nextDueDate.getMonth() + 3 * faker.number.int({ min: 0, max: 4 })
        )
        break
      case 'yearly':
        nextDueDate.setFullYear(
          nextDueDate.getFullYear() + faker.number.int({ min: 0, max: 2 })
        )
        break
    }

    const endDate =
      status === 'completed'
        ? faker.date.recent()
        : faker.helpers.maybe(
            () => faker.date.future({ years: 2, refDate: nextDueDate }),
            { probability: 0.4 }
          )

    return {
      id: faker.string.uuid(),
      number: `REC-${startDate.getFullYear()}-${String(faker.number.int({ min: 1, max: 999 })).padStart(4, '0')}`,
      client_id: faker.string.uuid(),
      client_name: faker.person.fullName(),
      subtotal,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      total,
      currency: 'USD',
      frequency,
      start_date: startDate.toISOString(),
      end_date: endDate?.toISOString(),
      next_due_date: nextDueDate.toISOString(),
      status,
      line_items: lineItems,
      notes: faker.lorem.sentence(),
      created_at: startDate.toISOString(),
      updated_at: faker.date.recent().toISOString(),
    }
  })
}

export const recurringInvoices = generateRecurringInvoices(50)
