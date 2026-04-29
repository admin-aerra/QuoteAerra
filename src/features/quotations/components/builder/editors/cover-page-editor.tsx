import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

  const selectedClient: ClientSuggestion | null = data.clientId
    ? {
        id: data.clientId,
        name: data.clientName,
        company: '',
        email: '',
        phone: '',
        address: '',
      }
    : null

  const handleClientSelect = (client: ClientSuggestion) => {
    handleChange({
      clientId: client.id,
      clientName: client.name,
    })
    updateClient(client.id, client.name)
  }

  return (
    <div className='space-y-6'>
      <ClientCombobox
        selectedClient={selectedClient}
        onSelect={handleClientSelect}
      />

      <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
        <div className='space-y-2'>
          <Label htmlFor='projectTitle'>Project Title</Label>
          <Input
            id='projectTitle'
            value={data.projectTitle}
            onChange={(e) => handleChange({ projectTitle: e.target.value })}
            placeholder='e.g., QMaker Client V2'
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
