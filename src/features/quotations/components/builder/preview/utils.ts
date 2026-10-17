import type { QuotationData } from '@/features/quotations/hooks/use-quotations'
import {
  normalizeBilling,
  type ProposalDocument,
  type ProposalSection,
  type SectionData,
  type SectionType,
} from '../types'

/**
 * Replaces template variables like {{client_name}} with actual document data.
 */
export function replaceVariables(content: string, document: ProposalDocument) {
  if (!content) return content
  return content
    .replace(/{{client_name}}/g, document?.clientName || 'Client Name')
    .replace(/{{project_title}}/g, document?.title || 'Project Title')
    .replace(/{{issue_date}}/g, new Date().toLocaleDateString())
}

interface QuotationSection {
  id?: string
  type: SectionType
  title: string
  content: SectionData[SectionType]
  is_active?: boolean
}

interface QuotationLineItem {
  id?: string
  description?: string
  quantity?: number
  unit_price?: number
  tax_rate?: number
}

/**
 * Maps standard Supabase QuotationData to the ProposalDocument structure used by the builder/viewer.
 * This ensures that data from the backend is compatible with the frontend's paged rendering logic.
 */
export function mapQuotationToProposal(
  quotation: QuotationData
): ProposalDocument {
  let sections: ProposalSection[] = []

  if (
    quotation.sections &&
    Array.isArray(quotation.sections) &&
    quotation.sections.length > 0
  ) {
    const quotationSections =
      quotation.sections as unknown as QuotationSection[]
    sections = quotationSections.map((s, index) => ({
      id: s.id || crypto.randomUUID(),
      type: s.type,
      label: s.title,
      data:
        s.type === 'pricing'
          ? {
              ...(s.content as SectionData['pricing']),
              billing: normalizeBilling(
                (s.content as SectionData['pricing'])?.billing
              ),
            }
          : s.content,
      isVisible: s.is_active !== false,
      order: index,
    }))
  } else {
    // Legacy fallback: Create a pricing section from line_items
    const lineItems = (Array.isArray(quotation.line_items)
      ? quotation.line_items
      : []) as unknown as QuotationLineItem[]

    if (lineItems.length > 0) {
      sections.push({
        id: crypto.randomUUID(),
        type: 'pricing' as const,
        label: 'Pricing',
        data: {
          items: lineItems.map((item) => ({
            id: item.id || crypto.randomUUID(),
            description: item.description || '',
            quantity: 1, // Force quantity to 1
            unitPrice: item.unit_price || 0,
            taxRate: item.tax_rate || 0,
            isOptional: false,
            category: 'Standard',
            billingType: 'one-time' as const,
          })),
          discountType:
            (quotation.discount_type as 'percentage' | 'fixed') || 'percentage',
          discountValue: quotation.discount_value || 0,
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
        type: 'about' as const,
        label: 'Notes',
        data: { content: quotation.notes },
        isVisible: true,
        order: sections.length,
      })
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
    countryCode:
      (quotation as Record<string, unknown>).country_code?.toString() || 'US',
    tax_rate: quotation.tax_rate || 0,
    theme,
    sections,
    createdAt: quotation.created_at || '',
    updatedAt: quotation.updated_at || '',
  }
}
