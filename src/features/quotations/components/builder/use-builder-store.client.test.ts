import { describe, expect, it } from 'vitest'
import { useBuilderStore } from './use-builder-store'

function fakeQuotation() {
  return {
    id: 'q-1',
    number: 'Q-0001',
    client_id: null,
    client_name: '',
    currency: 'USD',
    country_code: 'US',
    tax_rate: 0,
    theme: null,
    sections: [
      {
        id: 'cover-1',
        type: 'cover',
        title: 'Cover Page',
        is_active: true,
        content: {
          projectTitle: '',
          subtitle: '',
          clientId: '',
          clientName: '',
        },
      },
    ],
    created_at: '',
    updated_at: '',
  } as unknown as Parameters<
    ReturnType<typeof useBuilderStore.getState>['loadQuotation']
  >[0]
}

describe('client pick flow', () => {
  it('propagates dropdown pick to document.clientName', () => {
    useBuilderStore.getState().loadQuotation(fakeQuotation())
    let doc = useBuilderStore.getState().document
    expect(doc?.clientName).toBe('')

    // simulate CoverPageEditor.handleClientSelect
    const { updateSection, updateClient } = useBuilderStore.getState()
    updateSection('cover-1', { clientId: 'c-1', clientName: 'Acme Corp' })
    updateClient('c-1', 'Acme Corp')

    doc = useBuilderStore.getState().document
    expect(doc?.clientId).toBe('c-1')
    expect(doc?.clientName).toBe('Acme Corp')
    const cover = doc?.sections.find((s) => s.id === 'cover-1')
    expect((cover?.data as { clientName: string }).clientName).toBe(
      'Acme Corp'
    )
    expect(useBuilderStore.getState().isDirty).toBe(true)
  })
})
