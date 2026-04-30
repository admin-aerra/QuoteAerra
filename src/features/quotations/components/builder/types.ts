export type SectionType =
  | 'cover'
  | 'about'
  | 'scope'
  | 'timeline'
  | 'pricing'
  | 'team'
  | 'terms'
  | 'contact'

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
