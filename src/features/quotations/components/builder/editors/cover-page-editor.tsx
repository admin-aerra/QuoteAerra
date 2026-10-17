import { useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useClient } from '@/features/clients/hooks/use-clients'
import {
  ClientCombobox,
  type ClientSuggestion,
} from '@/features/quotations/components/client-combobox'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface CoverPageEditorProps {
  section: ProposalSection<'cover'>
}

export const CoverPageEditor = ({ section }: CoverPageEditorProps) => {
  const { updateSection, updateClient } = useBuilderStore()
  const { data } = section

  const handleChange = (newData: Partial<typeof data>) => {
    updateSection(section.id, newData)
  }

  // Single source of truth is the clients table (via Client * selector).
  // If a client is linked, resolve its canonical name and keep the cover
  // section + document in sync. This heals rows where quotations.client_name
  // is stale ('Untitled Client') but the cover section already has a client.
  const { data: linkedClient } = useClient(data.clientId ?? '')

  const selectedClient: ClientSuggestion | null = data.clientId
    ? {
        id: data.clientId,
        name: linkedClient?.name?.trim() || data.clientName,
        company: '',
        email: linkedClient?.email ?? '',
        phone: linkedClient?.phone ?? '',
        address: linkedClient?.address ?? '',
      }
    : null

  const handleClientSelect = (client: ClientSuggestion) => {
    handleChange({
      clientId: client.id,
      clientName: client.name,
    })
    updateClient(client.id, client.name)
  }

  useEffect(() => {
    if (!data.clientId) return
    const canonicalName = linkedClient?.name?.trim()
    if (!canonicalName) return
    if (data.clientName !== canonicalName) {
      handleChange({ clientId: data.clientId, clientName: canonicalName })
      updateClient(data.clientId, canonicalName)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.clientId, linkedClient?.name])

  return (
    <div className='space-y-6'>
      <ClientCombobox
        selectedClient={selectedClient}
        onSelect={handleClientSelect}
        showCompanyBadge={false}
      />

      <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
        <div className='space-y-2'>
          <Label htmlFor='projectTitle'>Project Title</Label>
          <Input
            id='projectTitle'
            value={data.projectTitle}
            onChange={(e) => handleChange({ projectTitle: e.target.value })}
            placeholder='e.g., Aerra Client V2'
          />
        </div>

        <div className='space-y-2'>
          <Label htmlFor='subtitle'>Subtitle</Label>
          <Input
            id='subtitle'
            value={data.subtitle}
            onChange={(e) => handleChange({ subtitle: e.target.value })}
            placeholder='e.g., Quotation Management Solution'
          />
        </div>
      </div>
    </div>
  )
}
