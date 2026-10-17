import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Check, ChevronsUpDown, Plus, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useClients } from '@/features/clients/hooks/use-clients'

const SEARCH_DEBOUNCE_MS = 300

export interface ClientSuggestion {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address: string
}

interface ClientComboboxProps {
  selectedClient: ClientSuggestion | null
  onSelect: (client: ClientSuggestion) => void
  showCompanyBadge?: boolean
}

export function ClientCombobox({
  selectedClient,
  onSelect,
  showCompanyBadge = true,
}: ClientComboboxProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce search input — fires query only after user stops typing
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search),
      SEARCH_DEBOUNCE_MS
    )
    return () => clearTimeout(timer)
  }, [search])

  const { data, isLoading, isFetching } = useClients({
    search: debouncedSearch || undefined,
    status: 'active',
    pageSize: 10,
  })

  const clients = data?.data ?? []

  const handleSearch = (value: string) => {
    setSearch(value)
  }

  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium'>Client *</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            role='combobox'
            aria-expanded={open}
            className='w-full justify-between'
          >
            {selectedClient ? (
              <div className='flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2'>
                <span className='font-medium'>{selectedClient.name}</span>
                {showCompanyBadge && selectedClient.company && (
                  <Badge variant='secondary' className='text-xs'>
                    {selectedClient.company}
                  </Badge>
                )}
              </div>
            ) : (
              <span className='text-muted-foreground'>
                Search for a client...
              </span>
            )}
            <ChevronsUpDown className='ms-2 h-4 w-4 shrink-0 opacity-50' />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className='w-[--radix-popover-trigger-width] p-0'
          align='start'
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder='Type client name or company...'
              value={search}
              onValueChange={handleSearch}
            />
            <CommandList>
              {isLoading ? (
                <div className='flex items-center justify-center py-6 text-sm text-muted-foreground'>
                  <Loader2 className='me-2 h-3 w-3 animate-spin' />
                  Loading clients...
                </div>
              ) : clients.length === 0 ? (
                <div className='py-6 text-center text-sm text-muted-foreground'>
                  {search !== debouncedSearch ? (
                    <span className='flex items-center justify-center'>
                      <Loader2 className='me-1.5 h-3 w-3 animate-spin' />
                      Searching...
                    </span>
                  ) : search ? (
                    'No clients found.'
                  ) : (
                    'Start typing to search...'
                  )}
                </div>
              ) : (
                <CommandGroup>
                  {clients.map((client) => (
                    <CommandItem
                      key={client.id}
                      value={`${client.name} ${client.company} ${client.email}`}
                      onSelect={() => {
                        onSelect({
                          id: client.id,
                          name: client.name,
                          company: client.company || '',
                          email: client.email || '',
                          phone: client.phone ?? '',
                          address: client.address ?? '',
                        })
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          'me-2 h-4 w-4',
                          selectedClient?.id === client.id
                            ? 'opacity-100'
                            : 'opacity-0'
                        )}
                      />
                      <div className='flex flex-1 flex-col'>
                        <span className='font-medium'>{client.name}</span>
                        <span className='text-xs text-muted-foreground'>
                          {client.company}
                          {client.email && ` · ${client.email}`}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                  {isFetching && (
                    <div className='flex items-center justify-center py-2 text-xs text-muted-foreground'>
                      <Loader2 className='me-1.5 h-3 w-3 animate-spin' />
                      Refreshing...
                    </div>
                  )}
                </CommandGroup>
              )}
            </CommandList>
            <div className='border-t p-2'>
              <Button
                variant='ghost'
                size='sm'
                className='w-full justify-start text-muted-foreground'
                onClick={() => {
                  setOpen(false)
                  navigate({ to: '/clients' })
                }}
              >
                <Plus className='me-2 h-3 w-3' />
                Create new client
              </Button>
            </div>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
