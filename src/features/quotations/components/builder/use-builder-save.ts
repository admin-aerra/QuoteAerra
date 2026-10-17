import { useCallback, useEffect, useRef, useState } from 'react'
import type { Json } from '@/lib/supabase/database.types'
import { supabase } from '@/lib/supabase/client'
import {
  useUpdateQuotation,
  type QuotationUpdate,
} from '@/features/quotations/hooks/use-quotations'
import { calculatePricingSummary } from '@/features/quotations/lib/calculations'
import { type ProposalDocument, type SectionData } from './types'
import { useBuilderStore } from './use-builder-store'

/**
 * Custom hook to handle saving the proposal builder state to Supabase.
 * Supports silent autosave (no status change) + manual draft saves.
 * Reads fresh document from the store so timers/shortcuts never use stale state.
 */
export function useBuilderSave() {
  const setIsDirty = useBuilderStore((state) => state.setIsDirty)
  const [isSaving, setIsSaving] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const lastSavedRef = useRef<string | null>(null)
  const isSavingRef = useRef(false)
  // Bumps on every document change. If it moves during a save flight,
  // the flight must NOT clear isDirty — otherwise edits made mid-save
  // (e.g. picking a client) are silently dropped.
  const editVersionRef = useRef(0)

  useEffect(() => {
    let prevDoc = useBuilderStore.getState().document
    const unsub = useBuilderStore.subscribe((state) => {
      if (state.document !== prevDoc) {
        prevDoc = state.document
        editVersionRef.current += 1
      }
    })
    return unsub
  }, [])

  const { mutateAsync: updateQuotationAsync } = useUpdateQuotation()
  const { mutateAsync: updateQuotationSilentAsync } = useUpdateQuotation(
    undefined,
    { silent: true }
  )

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
      // Prevent overlapping saves (autosave + Cmd+S racing)
      if (isSavingRef.current) return
      // Always read fresh state — timers/shortcuts/unmount flushes would
      // otherwise capture a stale `document` closure.
      const document = useBuilderStore.getState().document
      if (!document || !document.quotationId) return

      const sections = mapSectionsForSupabase(document)
      const theme = document.theme
      const currency = document.currency
      const countryCode = document.countryCode
      const taxRate = document.tax_rate

      // Sync denormalized totals so the quotations list (client/amount
      // columns) matches the builder preview. Aggregates all pricing
      // sections; required-items grand total, same as the preview.
      const pricingSections = document.sections.filter(
        (s) => s.type === 'pricing'
      )
      let subtotal = 0
      let discountAmount = 0
      let taxAmount = 0
      let grandTotal = 0
      let discountType: 'percentage' | 'fixed' | null = null
      let discountValue = 0
      for (const section of pricingSections) {
        const data = section.data as SectionData['pricing']
        if (!data || !Array.isArray(data.items)) continue
        if (discountType === null) {
          discountType = data.discountType ?? null
          discountValue = data.discountValue ?? 0
        }
        const summary = calculatePricingSummary({
          items: data.items.map((item) => ({
            id: item.id,
            description: item.description,
            quantity: item.quantity ?? 1,
            unitPrice: item.unitPrice ?? 0,
            taxRate: item.taxRate ?? 0,
            isOptional: item.isOptional ?? false,
            billingType: item.billingType ?? 'one-time',
            category: item.category,
          })),
          discountType: data.discountType ?? null,
          discountValue: data.discountValue ?? 0,
          documentTaxRate: taxRate ?? 0,
        })
        subtotal += summary.subtotal
        discountAmount += summary.discountAmount
        taxAmount += summary.taxAmount
        grandTotal += summary.grandTotal
      }

      // Client is single-sourced from the clients table via Client * selector.
      // Cover section holds the linked clientId; document may still hold the
      // stale 'Untitled Client' placeholder from older rows — ignore it.
      const coverData = document.sections.find((s) => s.type === 'cover')
        ?.data as SectionData['cover'] | undefined
      const isPlaceholder = (name?: string | null) =>
        !name || name.trim() === '' || name.trim() === 'Untitled Client'
      const clientId =
        coverData?.clientId || document.clientId || ''
      let clientName =
        !isPlaceholder(coverData?.clientName)
          ? coverData!.clientName.trim()
          : !isPlaceholder(document.clientName)
            ? document.clientName.trim()
            : ''

      // Fetch canonical client from clients table so quotations.client_name /
      // client_email / address always match the linked client.
      let clientEmail: string | null = null
      let clientAddress: string | null = null
      let clientCompany: string | null = null
      if (clientId) {
        const { data: linkedClient } = await supabase
          .from('clients')
          .select('name,email,address,company')
          .eq('id', clientId)
          .single()
        if (linkedClient) {
          if (linkedClient.name?.trim()) clientName = linkedClient.name.trim()
          clientEmail = linkedClient.email ?? null
          clientAddress = linkedClient.address ?? null
          clientCompany = linkedClient.company ?? null
        }
      }

      const payload: QuotationUpdate & { id: string } = {
        id: document.quotationId,
        sections: sections as Json,
        theme: theme as Json,
        currency,
        country_code: countryCode,
        tax_rate: taxRate,
        subtotal,
        discount_type: discountType,
        discount_value: discountValue,
        discount_amount: discountAmount,
        tax_amount: taxAmount,
        total: grandTotal,
        ...(clientId ? { client_id: clientId } : { client_id: null }),
        ...(clientName ? { client_name: clientName } : {}),
        ...(clientEmail !== null ? { client_email: clientEmail } : {}),
        ...(clientAddress !== null ? { client_address: clientAddress } : {}),
        ...(clientCompany !== null ? { client_company: clientCompany } : {}),
      }

      if (status) {
        payload.status = status
      }

      const stateJson = JSON.stringify(payload)

      // Only save if content has actually changed since last save, unless status is being updated
      if (lastSavedRef.current === stateJson && !status) return

      // eslint-disable-next-line no-console
      console.log('[useBuilderSave] Saving quotation:', {
        quotationId: document.quotationId,
        sectionCount: sections.length,
        sectionTypes: sections.map((s) => s.type),
        currency,
        countryCode,
        taxRate,
        clientId,
        clientName,
        total: grandTotal,
        status,
      })

      const startVersion = editVersionRef.current
      isSavingRef.current = true
      setIsSaving(true)

      try {
        // Silent autosave (no status change): no toast, no audit spam.
        // Explicit status saves (draft/sent): normal toast + audit.
        if (status) {
          await updateQuotationAsync(payload)
        } else {
          await updateQuotationSilentAsync(payload)
        }
        if (editVersionRef.current === startVersion) {
          lastSavedRef.current = stateJson
          setIsDirty(false)
          setLastSavedAt(new Date())
        } else {
          // Edits landed mid-save — keep dirty (and keep the old
          // lastSavedRef) so the next autosave tick persists them.
          // eslint-disable-next-line no-console
          console.warn(
            '[useBuilderSave] Edits during save flight; staying dirty.'
          )
        }
      } catch (err) {
        // eslint-disable-next-line no-console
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
        isSavingRef.current = false
        setIsSaving(false)
      }
    },
    [
      mapSectionsForSupabase,
      updateQuotationAsync,
      updateQuotationSilentAsync,
      setIsDirty,
    ]
  )

  return { isSaving, lastSavedAt, saveDocument }
}
