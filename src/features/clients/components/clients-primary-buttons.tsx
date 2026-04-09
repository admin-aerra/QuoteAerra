import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useClients } from './clients-provider'

export function ClientsPrimaryButtons() {
  const { setOpen, setCurrentClient } = useClients()

  const handleAddClient = () => {
    setCurrentClient(null)
    setOpen(true)
  }

  return (
    <div className='flex items-center gap-2'>
      <Button onClick={handleAddClient}>
        <Plus className='me-1 size-4' />
        Add Client
      </Button>
    </div>
  )
}
