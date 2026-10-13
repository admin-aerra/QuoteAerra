import type { ProposalSection } from '@/features/quotations/components/builder/types'

export interface ValidationIssue {
  type: 'error' | 'warning' | 'info'
  sectionId: string
  sectionType: string
  field: string
  message: string
  suggestion?: string
}

export interface ContentValidationResult {
  isValid: boolean
  issues: ValidationIssue[]
  warnings: ValidationIssue[]
  suggestions: ValidationIssue[]
}

export interface PDFLayoutMetrics {
  pageWidthMm: number
  pageHeightMm: number
  usableWidth: number
  usableHeight: number
  marginTop: number
  marginBottom: number
  marginLeft: number
  marginRight: number
}

const A4_LAYOUT: PDFLayoutMetrics = {
  pageWidthMm: 210,
  pageHeightMm: 297,
  usableWidth: 170,
  usableHeight: 257,
  marginTop: 20,
  marginBottom: 20,
  marginLeft: 20,
  marginRight: 20,
}

const SPACING_MAP: Record<string, number> = {
  compact: 12,
  standard: 16,
  spacious: 24,
}

export interface ProcessedContent {
  html: string
  validated: ContentValidationResult
  metrics: PDFLayoutMetrics
  warnings: string[]
}

function getSectionContent(section: ProposalSection): string {
  const data = section.data as Record<string, unknown>
  if (typeof data?.content === 'string') {
    return data.content
  }
  return ''
}

function getPricingItems(section: ProposalSection): Array<{
  id: string
  description: string
  unitPrice: number
}> {
  const data = section.data as Record<string, unknown>
  const items = data?.items
  if (Array.isArray(items)) {
    return items.map(
      (item: { id?: string; description?: string; unit_price?: number }) => ({
        id: item.id ?? '',
        description: item.description ?? '',
        unitPrice: item.unit_price ?? 0,
      })
    )
  }
  return []
}

function getScopeItems(section: ProposalSection): string[] {
  const data = section.data as Record<string, unknown>
  const items = data?.items
  if (Array.isArray(items)) {
    return items.map((item: string) => item)
  }
  return []
}

function getCoverData(section: ProposalSection): {
  projectTitle: string
  clientName: string
} {
  const data = section.data as { projectTitle?: string; clientName?: string }
  return {
    projectTitle: data?.projectTitle ?? '',
    clientName: data?.clientName ?? '',
  }
}

function getBillingConfig(section: ProposalSection): {
  enabled?: boolean
  milestones?: Array<{ label?: string; percentage?: number }>
  note?: string
} | null {
  const data = section.data as {
    billing?: {
      enabled?: boolean
      milestones?: Array<{ label?: string; percentage?: number }>
      note?: string
    }
  }
  return data?.billing ?? null
}

export function validateSectionContent(
  section: ProposalSection
): ContentValidationResult {
  const issues: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []
  const suggestions: ValidationIssue[] = []

  switch (section.type) {
    case 'about':
    case 'terms': {
      const content = getSectionContent(section)
      if (!content) {
        issues.push({
          type: 'error',
          sectionId: section.id,
          sectionType: section.type,
          field: 'content',
          message: 'Content is empty',
          suggestion: 'Add meaningful content for this section',
        })
      } else {
        const textOnly = content.replace(/<[^>]*>/g, '').trim()
        if (textOnly.length < 50 && section.type === 'about') {
          warnings.push({
            type: 'warning',
            sectionId: section.id,
            sectionType: section.type,
            field: 'content',
            message: 'Content may be too brief for professional appearance',
            suggestion: 'Consider adding more detail about your company',
          })
        }

        const hasShortParagraphs = content.match(/<p>[^<]{0,30}<\/p>/gi)
        if (hasShortParagraphs && hasShortParagraphs.length > 3) {
          warnings.push({
            type: 'warning',
            sectionId: section.id,
            sectionType: section.type,
            field: 'content',
            message: 'Multiple short paragraphs detected',
            suggestion:
              'Consider consolidating short paragraphs for better PDF layout',
          })
        }

        if (
          content.includes('<table') &&
          !content.match(/<table[^>]*style="/i)
        ) {
          suggestions.push({
            type: 'info',
            sectionId: section.id,
            sectionType: section.type,
            field: 'content',
            message: 'Tables may not render optimally in PDF',
            suggestion:
              'Add inline styles to tables for consistent PDF rendering',
          })
        }
      }
      break
    }

    case 'cover': {
      const coverData = getCoverData(section)
      if (!coverData.projectTitle?.trim()) {
        issues.push({
          type: 'error',
          sectionId: section.id,
          sectionType: 'cover',
          field: 'projectTitle',
          message: 'Project title is missing',
          suggestion: 'Add a project title',
        })
      }
      if (!coverData.clientName?.trim()) {
        warnings.push({
          type: 'warning',
          sectionId: section.id,
          sectionType: 'cover',
          field: 'clientName',
          message: 'Client name is missing',
          suggestion: 'Add the client name for a professional appearance',
        })
      }
      break
    }

    case 'pricing': {
      const items = getPricingItems(section)
      if (items.length === 0) {
        issues.push({
          type: 'error',
          sectionId: section.id,
          sectionType: 'pricing',
          field: 'items',
          message: 'No pricing items defined',
          suggestion: 'Add at least one pricing item',
        })
      } else {
        const emptyItems = items.filter(
          (item: { description: string }) => !item.description?.trim()
        )
        if (emptyItems.length > 0) {
          issues.push({
            type: 'error',
            sectionId: section.id,
            sectionType: 'pricing',
            field: 'items',
            message: `${emptyItems.length} pricing item(s) have empty descriptions`,
            suggestion: 'Add descriptions to all pricing items',
          })
        }

        const zeroPriceItems = items.filter(
          (item: { unitPrice: number }) => item.unitPrice === 0
        )
        if (zeroPriceItems.length > 0) {
          warnings.push({
            type: 'warning',
            sectionId: section.id,
            sectionType: 'pricing',
            field: 'items',
            message: `${zeroPriceItems.length} item(s) have zero price`,
            suggestion: 'Verify pricing items with zero price are intentional',
          })
        }
      }

      // Billing block checks (payment schedule)
      const billing = getBillingConfig(section)
      if (billing && billing.enabled !== false) {
        const milestones = billing.milestones || []
        if (milestones.length === 0) {
          warnings.push({
            type: 'warning',
            sectionId: section.id,
            sectionType: 'pricing',
            field: 'billing.milestones',
            message: 'Billing block is visible but has no payment milestones',
            suggestion: 'Add payment schedule milestones or hide the block',
          })
        } else {
          const totalPct = milestones.reduce(
            (sum, m) => sum + (Number(m.percentage) || 0),
            0
          )
          if (Math.abs(totalPct - 100) > 0.01) {
            warnings.push({
              type: 'warning',
              sectionId: section.id,
              sectionType: 'pricing',
              field: 'billing.milestones',
              message: `Payment schedule percentages total ${totalPct}% (expected 100%)`,
              suggestion: 'Adjust milestone percentages so they total 100%',
            })
          }

          const emptyLabels = milestones.filter((m) => !m.label?.trim()).length
          if (emptyLabels > 0) {
            warnings.push({
              type: 'warning',
              sectionId: section.id,
              sectionType: 'pricing',
              field: 'billing.milestones',
              message: `${emptyLabels} milestone(s) have empty labels`,
              suggestion: 'Name every milestone in the payment schedule',
            })
          }
        }

        if (!billing.note?.trim()) {
          suggestions.push({
            type: 'info',
            sectionId: section.id,
            sectionType: 'pricing',
            field: 'billing.note',
            message: 'No billing note provided',
            suggestion:
              'Add a payment terms note (e.g. "Development work begins after receipt of the initial payment.")',
          })
        }
      }
      break
    }

    case 'scope': {
      const items = getScopeItems(section)
      if (items.length === 0) {
        issues.push({
          type: 'error',
          sectionId: section.id,
          sectionType: 'scope',
          field: 'items',
          message: 'No scope items defined',
          suggestion: 'Add scope items',
        })
      }
      break
    }
  }

  const hasErrors = issues.length > 0

  return {
    isValid: !hasErrors,
    issues,
    warnings,
    suggestions,
  }
}

export function validateDocumentContent(sections: ProposalSection[]): {
  isValid: boolean
  results: Map<string, ContentValidationResult>
  allIssues: ValidationIssue[]
} {
  const results = new Map<string, ContentValidationResult>()
  const allIssues: ValidationIssue[] = []
  let isValid = true

  for (const section of sections) {
    if (!section.isVisible) continue

    const result = validateSectionContent(section)
    results.set(section.id, result)

    if (!result.isValid) isValid = false

    allIssues.push(...result.issues, ...result.warnings)
  }

  return { isValid, results, allIssues }
}

export function processContentForPDF(
  section: ProposalSection,
  theme: {
    spacing: 'compact' | 'standard' | 'spacious'
  }
): ProcessedContent {
  const validation = validateSectionContent(section)
  const warnings: string[] = []

  const spacingValue = SPACING_MAP[theme.spacing] ?? 16

  const content = getSectionContent(section)

  const sanitized = sanitizeHtmlForPDF(content)

  const textOnly = sanitized.replace(/<[^>]*>/g, '').trim()
  const estimatedLines = Math.ceil(textOnly.length / 80)
  const estimatedHeight = estimatedLines * (spacingValue * 1.5)

  if (estimatedHeight > A4_LAYOUT.usableHeight * 0.7) {
    warnings.push(`Section "${section.label}" content may span multiple pages`)
  }

  return {
    html: sanitized,
    validated: validation,
    metrics: A4_LAYOUT,
    warnings,
  }
}

export function sanitizeHtmlForPDF(html: string): string {
  let sanitized = html

  sanitized = sanitized.replace(
    /<span[^>]*style="[^"]*font-size:\s*(\d+)px[^"]*"[^>]*>/gi,
    (_match: string, size: string) => {
      const sizeNum = parseInt(size, 10)
      if (sizeNum > 24) {
        return '<span style="font-size: 24px">'
      }
      if (sizeNum < 8) {
        return '<span style="font-size: 8px">'
      }
      return _match
    }
  )

  sanitized = sanitized.replace(
    /style="[^"]*line-height:\s*(\d+(?:\.\d+)?)[^"]*"/g,
    'style="line-height: 1.5"'
  )

  sanitized = sanitized.replace(
    /<img[^>]*src="([^"]*)"[^>]*>/gi,
    (_match: string, src: string) => {
      if (src.startsWith('data:')) {
        return ''
      }
      return `<img src="${src}" style="max-width: 100%; height: auto;" />`
    }
  )

  return sanitized
}

export function getLayoutMetrics(
  format: 'a4' | 'letter' = 'a4'
): PDFLayoutMetrics {
  if (format === 'letter') {
    return {
      pageWidthMm: 215.9,
      pageHeightMm: 279.4,
      usableWidth: 175.9,
      usableHeight: 239.4,
      marginTop: 20,
      marginBottom: 20,
      marginLeft: 20,
      marginRight: 20,
    }
  }
  return A4_LAYOUT
}
