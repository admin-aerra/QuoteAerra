import { useMemo } from 'react'
import {
  validateDocumentContent,
  type ContentValidationResult,
  type ValidationIssue,
} from '@/lib/pdf/pdf-content-validator'
import type { ProposalDocument } from '@/features/quotations/components/builder/types'

export interface PDFValidationReport {
  isValid: boolean
  sectionResults: Map<string, ContentValidationResult>
  issues: ValidationIssue[]
  warnings: ValidationIssue[]
  suggestions: ValidationIssue[]
  canExport: boolean
  blockingIssues: string[]
}

export interface UsePDFValidationOptions {
  document?: ProposalDocument | null
}

export function usePDFValidation(options: UsePDFValidationOptions = {}) {
  const { document: propDocument } = options

  const report = useMemo((): PDFValidationReport | null => {
    const doc = propDocument
    if (!doc) return null

    const visibleSections = doc.sections.filter((s) => s.isVisible)
    const { isValid, results, allIssues } =
      validateDocumentContent(visibleSections)

    const issues = allIssues.filter((i) => i.type === 'error')
    const warnings = allIssues.filter((i) => i.type === 'warning')
    const suggestions = allIssues.filter((i) => i.type === 'info')

    return {
      isValid,
      sectionResults: results,
      issues,
      warnings,
      suggestions,
      canExport: isValid,
      blockingIssues: issues.map((i) => i.message),
    }
  }, [propDocument])

  const hasIssues = useMemo(() => {
    if (!report) return false
    return report.issues.length > 0 || report.warnings.length > 0
  }, [report])

  const criticalSections = useMemo(() => {
    if (!report) return []
    return report.sectionResults
      ? Array.from(report.sectionResults.entries())
          .filter(([, result]) => !result.isValid)
          .map(([id]) => id)
      : []
  }, [report])

  return {
    report,
    hasIssues,
    criticalSections,
  }
}

export function useSectionValidation(
  sectionId: string,
  document: ProposalDocument | null
) {
  const result = useMemo((): ContentValidationResult | null => {
    if (!document) return null

    const section = document.sections.find((s) => s.id === sectionId)
    if (!section) return null

    const visibleSections = document.sections.filter((s) => s.isVisible)
    const { results } = validateDocumentContent(visibleSections)

    return results.get(sectionId) ?? null
  }, [document, sectionId])

  return result
}
