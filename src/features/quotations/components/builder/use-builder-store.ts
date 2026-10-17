import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { QuotationData } from '@/features/quotations/hooks/use-quotations'
import {
  type ProposalDocument,
  type ProposalSection,
  type SectionType,
  type SectionData,
  createDefaultSection,
  normalizeBilling,
} from './types'

interface BuilderState {
  document: ProposalDocument | null
  activeSectionId: string | null
  leftPanelCollapsed: boolean
  rightPanelCollapsed: boolean
  previewZoom: number
  isMobileView: boolean
  isDirty: boolean

  setDocument: (doc: ProposalDocument) => void
  setQuotationId: (id: string) => void
  loadQuotation: (quotation: QuotationData) => void
  setActiveSection: (id: string | null) => void
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  setPreviewZoom: (zoom: number) => void
  setIsMobileView: (isMobile: boolean) => void
  setIsDirty: (isDirty: boolean) => void

  addSection: (type: SectionType) => void
  removeSection: (id: string) => void
  reorderSections: (activeId: string, overId: string) => void
  updateSection: <T extends SectionType>(
    id: string,
    data: Partial<ProposalSection<T>['data']>
  ) => void
  updateSectionLabel: (id: string, label: string) => void
  duplicateSection: (id: string) => void
  toggleSectionVisibility: (id: string) => void
  updateTheme: (theme: Partial<ProposalDocument['theme']>) => void
  updateClient: (id: string, name: string) => void
}

const STORAGE_KEY = 'proposal-builder-state'

const createInitialDocument = (): ProposalDocument => ({
  id: crypto.randomUUID(),
  title: 'Untitled Proposal',
  clientId: '',
  clientName: '',
  currency: 'USD',
  countryCode: 'US',
  tax_rate: 0,
  theme: {
    primaryColor: '#000000',
    secondaryColor: '#ffffff',
    headingFont: 'inter',
    bodyFont: 'inter',
    spacing: 'standard',
    preset: 'corporate',
  },
  sections: [
    createDefaultSection('cover', 0),
    createDefaultSection('about', 1),
    createDefaultSection('pricing', 2),
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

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

export const useBuilderStore = create<BuilderState>()(
  persist(
    (set, get) => ({
      document: null,
      activeSectionId: null,
      leftPanelCollapsed: true,
      rightPanelCollapsed: false,
      previewZoom: 100,
      isMobileView: false,
      isDirty: false,

      setDocument: (doc) => set({ document: doc, isDirty: true }),

      setQuotationId: (id) =>
        set((state) => ({
          document: state.document
            ? { ...state.document, quotationId: id }
            : null,
          isDirty: true,
        })),

      loadQuotation: (quotation) => {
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
                  (quotation.discount_type as 'percentage' | 'fixed') ||
                  'percentage',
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

        // Preserve the user's current section when reloading the same
        // document (e.g. switching back and forth) so the preview doesn't
        // jump to the first page; fall back to the first section otherwise.
        const currentActiveId = get().activeSectionId
        const preservedActiveId =
          currentActiveId && sections.some((s) => s.id === currentActiveId)
            ? currentActiveId
            : (sections[0]?.id ?? null)

        // Heal stale 'Untitled Client' rows: if the DB column is a placeholder
        // but the cover section already links a real client, prefer the cover.
        const rawClientName = (quotation.client_name ?? '').trim()
        const isPlaceholderName =
          rawClientName === '' || rawClientName === 'Untitled Client'
        const coverSection = sections.find((s) => s.type === 'cover')
        const coverClientId =
          (coverSection?.data as { clientId?: string } | undefined)?.clientId ??
          ''
        const coverClientName =
          (coverSection?.data as { clientName?: string } | undefined)
            ?.clientName ?? ''
        const resolvedClientId = quotation.client_id ?? coverClientId ?? ''
        const resolvedClientName = isPlaceholderName
          ? coverClientName || ''
          : rawClientName

        // Keep the cover section in sync with the resolved client so the
        // editor (Client * dropdown) shows the fetched client immediately.
        const syncedSections = sections.map((s) =>
          s.type === 'cover'
            ? {
                ...s,
                data: {
                  ...s.data,
                  clientId: resolvedClientId || coverClientId || '',
                  clientName: resolvedClientName,
                },
              }
            : s
        )

        set({
          document: {
            id: quotation.id,
            quotationId: quotation.id,
            title: quotation.number,
            clientId: resolvedClientId,
            clientName: resolvedClientName,
            currency: quotation.currency || 'USD',
            countryCode: quotation.country_code || 'US',
            tax_rate: quotation.tax_rate || 0,
            theme,
            sections: syncedSections,
            createdAt: quotation.created_at || '',
            updatedAt: quotation.updated_at || '',
          },
          activeSectionId: preservedActiveId,
          isDirty: false,
        })
      },

      setActiveSection: (id) => set({ activeSectionId: id }),

      toggleLeftPanel: () =>
        set((state) => ({ leftPanelCollapsed: !state.leftPanelCollapsed })),

      toggleRightPanel: () =>
        set((state) => ({ rightPanelCollapsed: !state.rightPanelCollapsed })),

      setPreviewZoom: (zoom) => set({ previewZoom: zoom }),

      setIsMobileView: (isMobile) => set({ isMobileView: isMobile }),

      setIsDirty: (isDirty) => set({ isDirty }),

      addSection: (type) => {
        const { document } = get()
        if (!document) return

        const newOrder = document.sections.length
        const newSection = createDefaultSection(type, newOrder)

        set({
          document: {
            ...document,
            sections: [...document.sections, newSection],
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      removeSection: (id) => {
        const { document } = get()
        if (!document) return

        const filteredSections = document.sections
          .filter((s) => s.id !== id)
          .map((s, index) => ({ ...s, order: index }))

        const { activeSectionId } = get()
        const newActiveSection =
          activeSectionId === id
            ? (filteredSections[0]?.id ?? null)
            : activeSectionId

        set({
          document: {
            ...document,
            sections: filteredSections,
            updatedAt: new Date().toISOString(),
          },
          activeSectionId: newActiveSection,
          isDirty: true,
        })
      },

      reorderSections: (activeId, overId) => {
        const { document } = get()
        if (!document) return

        const oldIndex = document.sections.findIndex((s) => s.id === activeId)
        const newIndex = document.sections.findIndex((s) => s.id === overId)

        if (oldIndex === -1 || newIndex === -1) return

        const sections = [...document.sections]
        const [removed] = sections.splice(oldIndex, 1)
        sections.splice(newIndex, 0, removed)

        const reorderedSections = sections.map((s, index) => ({
          ...s,
          order: index,
        }))

        set({
          document: {
            ...document,
            sections: reorderedSections,
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      updateSection: (id, data) => {
        const { document } = get()
        if (!document) return

        const sections = document.sections.map((section) =>
          section.id === id
            ? { ...section, data: { ...section.data, ...data } }
            : section
        )

        set({
          document: {
            ...document,
            sections,
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      updateSectionLabel: (id, label) => {
        const { document } = get()
        if (!document) return

        const sections = document.sections.map((section) =>
          section.id === id ? { ...section, label } : section
        )

        set({
          document: {
            ...document,
            sections,
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      duplicateSection: (id) => {
        const { document } = get()
        if (!document) return

        const sourceSection = document.sections.find((s) => s.id === id)
        if (!sourceSection) return

        const duplicated: ProposalSection = {
          ...sourceSection,
          id: crypto.randomUUID(),
          label: `${sourceSection.label} (Copy)`,
          order: document.sections.length,
        }

        set({
          document: {
            ...document,
            sections: [...document.sections, duplicated],
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      toggleSectionVisibility: (id) => {
        const { document } = get()
        if (!document) return

        const sections = document.sections.map((section) =>
          section.id === id
            ? { ...section, isVisible: !section.isVisible }
            : section
        )

        set({
          document: {
            ...document,
            sections,
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      updateTheme: (themeUpdates) => {
        const { document } = get()
        if (!document) return

        set({
          document: {
            ...document,
            theme: { ...document.theme, ...themeUpdates },
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },

      updateClient: (id, name) => {
        const { document } = get()
        if (!document) return

        set({
          document: {
            ...document,
            clientId: id,
            clientName: name,
            updatedAt: new Date().toISOString(),
          },
          isDirty: true,
        })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        leftPanelCollapsed: state.leftPanelCollapsed,
        rightPanelCollapsed: state.rightPanelCollapsed,
        previewZoom: state.previewZoom,
      }),
    }
  )
)

export const initializeBuilder = () => {
  const { document, setActiveSection } = useBuilderStore.getState()

  if (!document) {
    const newDoc = createInitialDocument()
    useBuilderStore.setState({
      document: newDoc,
      activeSectionId: newDoc.sections[0]?.id ?? null,
    })
  } else if (
    !document.sections.find(
      (s) => s.id === useBuilderStore.getState().activeSectionId
    )
  ) {
    setActiveSection(document.sections[0]?.id ?? null)
  }
}
