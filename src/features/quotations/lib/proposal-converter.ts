import type { QuotationData } from '@/features/quotations/hooks/use-quotations'
import {
  type ProposalDocument,
  type ProposalSection,
  type SectionType,
  type SectionData,
  createDefaultSection,
  normalizeBilling,
} from '../components/builder/types'

interface OldTimelineData {
  milestones?: Array<{
    title?: string
    date?: string
    description?: string
  }>
  phases?: unknown[]
}

const migrateSectionData = (
  type: SectionType,
  data: ProposalSection['data'] | OldTimelineData
): ProposalSection['data'] => {
  if (type === 'timeline') {
    const timelineData = data as OldTimelineData
    // Check if it's the old structure
    if (timelineData && timelineData.milestones && !timelineData.phases) {
      return {
        config: {
          mode: 'relative',
          showGanttSummary: true,
        },
        phases: (timelineData.milestones || []).map((m) => ({
          id: crypto.randomUUID(),
          title: m.title || '',
          startDate: '',
          endDate: '',
          description: 'Project milestone.',
          milestones: [
            {
              id: crypto.randomUUID(),
              title: m.title || '',
              startDate: m.date || '',
              endDate: m.date || '',
              description: m.description || '',
              deliverables: [],
            },
          ],
        })),
        clientObligations: [],
        assumptions: [],
      }
    }
  }

  if (type === 'pricing') {
    const pricingData = data as SectionData['pricing']
    const billing = normalizeBilling(pricingData?.billing)
    // Ensure items exist and have all required fields
    if (pricingData && Array.isArray(pricingData.items)) {
      return {
        ...pricingData,
        items: pricingData.items.map((item) => {
          const rawItem = item as unknown as Record<string, unknown>
          return {
            ...item,
            quantity: 1, // Force quantity to 1
            billingType:
              item.billingType ||
              (rawItem.billing_type as SectionData['pricing']['items'][0]['billingType']) ||
              'one-time',
            isOptional:
              item.isOptional !== undefined
                ? item.isOptional
                : rawItem.is_optional !== undefined
                  ? !!rawItem.is_optional
                  : false,
            category:
              item.category || (rawItem.category as string) || 'General',
            taxRate: item.taxRate || (rawItem.tax_rate as number) || 0,
            unitPrice: item.unitPrice || (rawItem.unit_price as number) || 0,
          }
        }),
        discountType: pricingData.discountType || 'percentage',
        discountValue: pricingData.discountValue || 0,
        billing,
      }
    }
    return { ...pricingData, billing }
  }

  return data as ProposalSection['data']
}

export function convertQuotationToProposal(
  quotation: QuotationData
): ProposalDocument {
  let sections: ProposalSection[] = []

  if (
    quotation.sections &&
    Array.isArray(quotation.sections) &&
    quotation.sections.length > 0
  ) {
    sections = (quotation.sections as Array<Record<string, unknown>>).map(
      (s, index) => {
        const type = s.type as SectionType
        const rawData = s.content as ProposalSection['data']
        return {
          id: (s.id as string) || crypto.randomUUID(),
          type,
          label: s.title as string,
          data: migrateSectionData(type, rawData),
          isVisible: s.is_active !== false,
          order: index,
        }
      }
    ) as ProposalSection[]
  } else {
    // Legacy fallback: Create a pricing section from line_items
    const lineItems = Array.isArray(quotation.line_items)
      ? (quotation.line_items as Array<Record<string, unknown>>)
      : []
    if (lineItems.length > 0) {
      sections.push({
        id: crypto.randomUUID(),
        type: 'pricing',
        label: 'Pricing',
        data: {
          items: lineItems.map((item: Record<string, unknown>) => ({
            id: (item.id as string) || crypto.randomUUID(),
            description: (item.description as string) || '',
            quantity: 1, // Force quantity to 1
            unitPrice: (item.unit_price as number) || 0,
            taxRate: (item.tax_rate as number) || 0,
            isOptional: false,
            category: 'Standard',
            billingType: 'one-time' as const,
          })),
          discountType:
            (quotation.discount_type as 'percentage' | 'fixed') || 'percentage',
          discountValue: (quotation.discount_value as number) || 0,
          billing: normalizeBilling(undefined),
        },
        isVisible: true,
        order: 0,
      })
    }

    // Add narrative section if notes exist
    if (quotation.notes) {
      sections.push({
        id: crypto.randomUUID(),
        type: 'about',
        label: 'Notes',
        data: { content: quotation.notes },
        isVisible: true,
        order: sections.length,
      })
    }

    // Default sections if still empty
    if (sections.length === 0) {
      sections = [
        createDefaultSection('cover', 0),
        createDefaultSection('about', 1),
        createDefaultSection('pricing', 2),
      ]
    }
  }

  const theme = (quotation.theme as ProposalDocument['theme']) || {
    primaryColor: '#3b82f6',
    secondaryColor: '#8b5cf6',
    headingFont: 'inter',
    bodyFont: 'inter',
    spacing: 'standard',
    preset: 'corporate',
  }

  return {
    id: quotation.id,
    quotationId: quotation.id,
    title: quotation.number,
    clientId: quotation.client_id ?? '',
    clientName:
      quotation.client_name?.trim() === 'Untitled Client'
        ? ''
        : (quotation.client_name ?? ''),
    currency: quotation.currency || 'USD',
    countryCode: quotation.country_code || 'US',
    tax_rate: quotation.tax_rate || 0,
    theme,
    sections,
    createdAt: quotation.created_at || '',
    updatedAt: quotation.updated_at || '',
  }
}
