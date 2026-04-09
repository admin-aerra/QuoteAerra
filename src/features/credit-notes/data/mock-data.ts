import { faker } from '@faker-js/faker'
import type { CreditNote } from '@/lib/types'

export function generateCreditNotes(count: number = 40): CreditNote[] {
  const statuses: CreditNote['status'][] = [
    'draft',
    'issued',
    'applied',
    'cancelled',
  ]
  const weights = [15, 35, 40, 10]
  const reasons = [
    'Overpayment on invoice',
    'Cancelled service refund',
    'Pricing error correction',
    'Product return',
    'Discount applied retroactively',
    'Duplicate payment received',
    'Service level adjustment',
    'End-of-year reconciliation',
  ]

  return Array.from({ length: count }, () => {
    const status = faker.helpers.weightedArrayElement(
      statuses.map((s, i) => ({ value: s, weight: weights[i] }))
    )
    const amount = faker.number.float({
      min: 50,
      max: 10000,
      fractionDigits: 2,
    })
    const createdAt = faker.date.past({ years: 1 })

    return {
      id: faker.string.uuid(),
      number: `CN-${createdAt.getFullYear()}-${String(faker.number.int({ min: 1, max: 9999 })).padStart(4, '0')}`,
      invoice_id: faker.string.uuid(),
      invoice_number: `INV-${createdAt.getFullYear()}-${String(faker.number.int({ min: 1, max: 9999 })).padStart(4, '0')}`,
      client_name: faker.person.fullName(),
      amount,
      reason: faker.helpers.arrayElement(reasons),
      notes: faker.helpers.maybe(() => faker.lorem.sentence(), {
        probability: 0.6,
      }),
      status,
      created_at: createdAt.toISOString(),
      updated_at: faker.date.recent().toISOString(),
    }
  })
}

export const creditNotes = generateCreditNotes(40)
