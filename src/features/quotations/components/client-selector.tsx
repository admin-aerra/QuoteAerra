import type { Client } from '@/lib/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ClientSelectorProps {
  clients: Client[]
  selectedId: string
  onSelect: (client: Client) => void
}

export function ClientSelector({
  clients,
  selectedId,
  onSelect,
}: ClientSelectorProps) {
  const selectedClient = clients.find((c) => c.id === selectedId)

  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium'>Select Client *</label>
      <Select
        value={selectedId}
        onValueChange={(value) => {
          const client = clients.find((c) => c.id === value)
          if (client) onSelect(client)
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder='Choose a client...' />
        </SelectTrigger>
        <SelectContent>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              {client.name} — {client.company}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selectedClient && (
        <div className='space-y-1 rounded-md border bg-muted/50 p-3 text-sm'>
          <p className='font-medium'>{selectedClient.name}</p>
          <p className='text-muted-foreground'>{selectedClient.company}</p>
          <p className='text-muted-foreground'>{selectedClient.email}</p>
          {selectedClient.address && (
            <p className='text-muted-foreground'>{selectedClient.address}</p>
          )}
        </div>
      )}
    </div>
  )
}
