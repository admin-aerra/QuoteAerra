export type SectionType =
  | 'cover'
  | 'about'
  | 'scope'
  | 'timeline'
  | 'pricing'
  | 'team'
  | 'terms'
  | 'contact'

export type BillingType =
  | 'one-time'
  | 'milestone'
  | 'monthly'
  | 'quarterly'
  | 'annual'

export interface BillingMilestone {
  id: string
  label: string
  percentage: number
  /** null = auto-derived (percentage × grand total); number = manual override */
  amountOverride: number | null
}

export interface BillingConfig {
  enabled: boolean
  type: BillingType
  milestones: BillingMilestone[]
  note: string
}

export const BILLING_TYPE_LABELS: Record<BillingType, string> = {
  'one-time': 'One-Time Project',
  milestone: 'Milestone-Based',
  monthly: 'Monthly Retainer',
  quarterly: 'Quarterly Retainer',
  annual: 'Annual Retainer',
}

export const BILLING_LIMITS = {
  milestoneLabel: 100,
  note: 500,
} as const

export function createDefaultBilling(): BillingConfig {
  return {
    enabled: true,
    type: 'one-time',
    milestones: [
      {
        id: crypto.randomUUID(),
        label: 'Project Confirmation',
        percentage: 30,
        amountOverride: null,
      },
      {
        id: crypto.randomUUID(),
        label: 'Core Development Completion',
        percentage: 40,
        amountOverride: null,
      },
      {
        id: crypto.randomUUID(),
        label: 'Final Testing & Delivery',
        percentage: 30,
        amountOverride: null,
      },
    ],
    note: 'Development work begins after receipt of the initial payment.',
  }
}

/**
 * Normalizes possibly-partial/legacy billing data into a complete BillingConfig.
 * Injects defaults when the billing object is missing entirely (old quotations).
 */
export function normalizeBilling(
  raw: unknown,
  fallback: BillingConfig = createDefaultBilling()
): BillingConfig {
  if (!raw || typeof raw !== 'object') return fallback
  const b = raw as Partial<BillingConfig>
  return {
    enabled: typeof b.enabled === 'boolean' ? b.enabled : fallback.enabled,
    type: b.type && b.type in BILLING_TYPE_LABELS ? b.type : fallback.type,
    milestones: Array.isArray(b.milestones)
      ? b.milestones.map((m) => ({
          id: m?.id || crypto.randomUUID(),
          label: typeof m?.label === 'string' ? m.label : '',
          percentage:
            typeof m?.percentage === 'number' && Number.isFinite(m.percentage)
              ? m.percentage
              : 0,
          amountOverride:
            typeof m?.amountOverride === 'number' &&
            Number.isFinite(m.amountOverride)
              ? m.amountOverride
              : null,
        }))
      : fallback.milestones,
    note: typeof b.note === 'string' ? b.note : fallback.note,
  }
}

export interface SectionData {
  cover: {
    projectTitle: string
    subtitle: string
    clientId?: string
    clientName: string
  }
  about: {
    content: string
  }
  scope: {
    summary: string
    categories: Array<{
      id: string
      title: string
      items: Array<{
        id: string
        task: string
        description?: string
        isCrucial: boolean
      }>
    }>
    deliverables: Array<{
      id: string
      item: string
      format: string
    }>
    exclusions: string[]
    assumptions: string[]
    acceptanceCriteria: string
  }
  timeline: {
    config: {
      mode: 'relative' | 'absolute'
      showGanttSummary: boolean
    }
    phases: Array<{
      id: string
      title: string
      startDate: string
      endDate: string
      description?: string
      milestones: Array<{
        id: string
        title: string
        startDate: string
        endDate: string
        description: string
        deliverables: string[]
      }>
    }>
    clientObligations: Array<{
      id: string
      task: string
      deadline: string
      impactOfDelay: string
    }>
    assumptions: string[]
  }
  pricing: {
    items: Array<{
      id: string
      description: string
      quantity: number
      unitPrice: number
      taxRate: number
      isOptional: boolean
      category: string
      billingType: 'one-time' | 'milestone' | 'monthly' | 'quarterly' | 'annual'
    }>
    discountType: 'percentage' | 'fixed'
    discountValue: number
    billing: BillingConfig
  }
  team: {
    members: Array<{
      name: string
      role: string
      bio: string
    }>
  }
  terms: {
    content: string
  }
  contact: {
    name: string
    email: string
    phone: string
    address: string
  }
}

export interface ProposalSection<T extends SectionType = SectionType> {
  id: string
  type: T
  label: string
  data: SectionData[T]
  isVisible: boolean
  order: number
}

export interface ProposalDocument {
  id: string
  quotationId?: string
  title: string
  clientId: string
  clientName: string
  currency: string
  countryCode: string
  tax_rate: number
  theme: {
    primaryColor: string
    secondaryColor: string
    headingFont: string
    bodyFont: string
    spacing: 'compact' | 'standard' | 'spacious'
    preset: 'corporate' | 'minimal' | 'creative'
  }
  sections: ProposalSection[]
  createdAt: string
  updatedAt: string
}

export const DEFAULT_SECTION_TYPES: Array<{
  type: SectionType
  label: string
  icon: string
}> = [
  { type: 'cover', label: 'Cover Page', icon: 'FileText' },
  { type: 'about', label: 'About Us', icon: 'Users' },
  { type: 'scope', label: 'Scope of Work', icon: 'ListTodo' },
  { type: 'timeline', label: 'Timeline', icon: 'Calendar' },
  { type: 'pricing', label: 'Pricing', icon: 'DollarSign' },
  { type: 'team', label: 'Team', icon: 'UserCog' },
  { type: 'terms', label: 'Terms & Conditions', icon: 'File' },
  { type: 'contact', label: 'Contact', icon: 'Mail' },
]

export const createDefaultSection = (
  type: SectionType,
  order: number
): ProposalSection => {
  const defaults: Record<SectionType, SectionData[SectionType]> = {
    cover: {
      projectTitle: '',
      subtitle: '',
      clientId: '',
      clientName: '',
    },
    about: {
      content: '',
    },
    scope: {
      summary: '',
      categories: [
        {
          id: crypto.randomUUID(),
          title: 'General Services',
          items: [
            {
              id: crypto.randomUUID(),
              task: '',
              description: '',
              isCrucial: false,
            },
          ],
        },
      ],
      deliverables: [],
      exclusions: [],
      assumptions: [],
      acceptanceCriteria: '',
    },
    timeline: {
      config: {
        mode: 'relative',
        showGanttSummary: true,
      },
      phases: [
        {
          id: crypto.randomUUID(),
          title: 'Discovery & Planning',
          startDate: '',
          endDate: '',
          description: 'Initial requirements gathering and project kickoff.',
          milestones: [
            {
              id: crypto.randomUUID(),
              title: 'Project Kickoff',
              startDate: '',
              endDate: '',
              description: 'Initial meeting with stakeholders.',
              deliverables: ['Project Roadmap', 'Communication Plan'],
            },
          ],
        },
      ],
      clientObligations: [],
      assumptions: [
        'Client will provide feedback within 24-48 hours.',
        'All required access (API keys, environments) provided by Day 3.',
      ],
    },
    pricing: {
      items: [],
      discountType: 'percentage',
      discountValue: 0,
      billing: createDefaultBilling(),
    },
    team: {
      members: [],
    },
    terms: {
      content: '',
    },
    contact: {
      name: '',
      email: '',
      phone: '',
      address: '',
    },
  }

  const labels: Record<SectionType, string> = {
    cover: 'Cover Page',
    about: 'About Us',
    scope: 'Scope of Work',
    timeline: 'Timeline',
    pricing: 'Pricing',
    team: 'Team',
    terms: 'Terms & Conditions',
    contact: 'Contact',
  }

  return {
    id: crypto.randomUUID(),
    type,
    label: labels[type],
    data: defaults[type] as SectionData[typeof type],
    isVisible: true,
    order,
  }
}
