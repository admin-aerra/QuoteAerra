import { faker } from '@faker-js/faker'
import type { AuditLog } from '@/lib/types'

const ENTITY_TYPES: AuditLog['entity_type'][] = [
  'quotation',
  'invoice',
  'client',
  'payment',
  'credit_note',
]
const ACTIONS: AuditLog['action'][] = [
  'created',
  'updated',
  'deleted',
  'sent',
  'viewed',
  'accepted',
  'rejected',
  'paid',
  'shared',
  'downloaded',
]

const ENTITY_LABELS: Record<string, string> = {
  quotation: 'Quotation',
  invoice: 'Invoice',
  client: 'Client',
  payment: 'Payment',
  credit_note: 'Credit Note',
}

const ACTION_LABELS: Record<string, string> = {
  created: 'Created',
  updated: 'Updated',
  deleted: 'Deleted',
  sent: 'Sent',
  viewed: 'Viewed',
  accepted: 'Accepted',
  rejected: 'Rejected',
  paid: 'Paid',
  shared: 'Shared',
  downloaded: 'Downloaded',
}

function generateEntityNumber(entityType: AuditLog['entity_type']): string {
  const prefix =
    entityType === 'quotation'
      ? 'QT'
      : entityType === 'invoice'
        ? 'INV'
        : entityType === 'credit_note'
          ? 'CN'
          : ''
  if (!prefix) return faker.string.uuid()
  return `${prefix}-2026-${String(faker.number.int({ min: 1, max: 9999 })).padStart(4, '0')}`
}

function generateActionDetails(
  entityType: AuditLog['entity_type'],
  action: AuditLog['action']
): string {
  const entityNum = generateEntityNumber(entityType)
  switch (action) {
    case 'created':
      return `Created new ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'updated':
      return `Updated ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'deleted':
      return `Deleted ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'sent':
      return `Sent ${ENTITY_LABELS[entityType]} ${entityNum} to client`
    case 'viewed':
      return `Client viewed ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'accepted':
      return `Client accepted ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'rejected':
      return `Client rejected ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'paid':
      return `Payment recorded for ${ENTITY_LABELS[entityType]} ${entityNum}`
    case 'shared':
      return `Shared ${ENTITY_LABELS[entityType]} ${entityNum} via link`
    case 'downloaded':
      return `Downloaded PDF for ${ENTITY_LABELS[entityType]} ${entityNum}`
    default:
      return `Action on ${ENTITY_LABELS[entityType]} ${entityNum}`
  }
}

export function generateAuditLogs(count: number = 100): AuditLog[] {
  return Array.from({ length: count }, () => {
    const entityType = faker.helpers.arrayElement(ENTITY_TYPES)
    const action = faker.helpers.arrayElement(ACTIONS)
    const createdAt = faker.date.recent({ days: 30 })

    return {
      id: faker.string.uuid(),
      entity_type: entityType,
      entity_id: faker.string.uuid(),
      entity_number: generateEntityNumber(entityType),
      action,
      user_name: faker.person.fullName(),
      user_email: faker.internet.email(),
      details: generateActionDetails(entityType, action),
      ip_address: faker.internet.ipv4(),
      created_at: createdAt.toISOString(),
    }
  }).sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
}

export const auditLogs = generateAuditLogs(100)

export const ENTITY_OPTIONS = ENTITY_TYPES.map((type) => ({
  label: ENTITY_LABELS[type],
  value: type,
}))

export const ACTION_OPTIONS = ACTIONS.map((action) => ({
  label: ACTION_LABELS[action],
  value: action,
}))
