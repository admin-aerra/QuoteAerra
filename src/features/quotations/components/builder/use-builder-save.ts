import { useCallback, useRef, useState } from 'react'
import type { Json } from '@/lib/supabase/database.types'
import {
  useUpdateQuotation,
  type QuotationUpdate,
} from '@/features/quotations/hooks/use-quotations'
import { type ProposalDocument } from './types'
import { useBuilderStore } from './use-builder-store'

/**
 * Custom hook to handle saving the proposal builder state to Supabase.
 */
export function useBuilderSave() {
  const document = useBuilderStore((state) => state.document)
  const setIsDirty = useBuilderStore((state) => state.setIsDirty)
  const [isSaving, setIsSaving] = useState(false)
  const lastSavedRef = useRef<string | null>(null)

  const { mutateAsync: updateQuotationAsync } = useUpdateQuotation()

  // Mapping function to transform builder sections to Supabase JSONB sections
  const mapSectionsForSupabase = useCallback((doc: ProposalDocument) => {
    return doc.sections.map((section) => ({
      id: section.id,
      type: section.type,
      title: section.label,
      is_active: section.isVisible,
      content: section.data as Json,
    }))
  }, [])

  const saveDocument = useCallback(
    async (status?: string) => {
      if (!document || !document.quotationId) return

      const sections = mapSectionsForSupabase(document)
      const theme = document.theme
      const currency = document.currency
      const countryCode = document.countryCode
      const taxRate = document.tax_rate

      const payload: QuotationUpdate & { id: string } = {
        id: document.quotationId,
        sections: sections as Json,
        theme: theme as Json,
        currency,
        country_code: countryCode,
        tax_rate: taxRate,
      }

      if (status) {
        payload.status = status
      }

      const stateJson = JSON.stringify(payload)

      // Only save if content has actually changed since last save, unless status is being updated
      if (lastSavedRef.current === stateJson && !status) return

      console.log('[useBuilderSave] Saving quotation:', {
        quotationId: document.quotationId,
        sectionCount: sections.length,
        sectionTypes: sections.map((s) => s.type),
        currency,
        countryCode,
        taxRate,
        status,
      })

      setIsSaving(true)

      try {
        await updateQuotationAsync(payload)
        lastSavedRef.current = stateJson
        setIsDirty(false)
      } catch (err) {
        console.error('[useBuilderSave] Save failed:', {
          error: err,
          message: (err as { message?: string })?.message,
          details: (err as { details?: string })?.details,
          hint: (err as { hint?: string })?.hint,
          code: (err as { code?: string })?.code,
          payload: JSON.stringify(payload, null, 2),
        })
        throw err
      } finally {
        setIsSaving(false)
      }
    },
    [document, mapSectionsForSupabase, updateQuotationAsync, setIsDirty]
  )

  return { isSaving, saveDocument }
}
