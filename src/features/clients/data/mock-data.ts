import { faker } from '@faker-js/faker'
import type { Client } from '@/lib/types'

export function generateClients(count: number = 200): Client[] {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    company: faker.company.name(),
    email: faker.internet.email(),
    phone: faker.phone.number(),
    address: faker.location.streetAddress(),
    tax_number: faker.string.numeric(10),
    notes: faker.lorem.sentence(),
    status: faker.helpers.arrayElement(['active', 'inactive']),
    created_at: faker.date.past({ years: 2 }).toISOString(),
    updated_at: faker.date.recent().toISOString(),
  }))
}

export const clients = generateClients(200)
