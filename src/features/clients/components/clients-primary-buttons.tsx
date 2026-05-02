import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useClientsContext } from './clients-provider'

export function ClientsPrimaryButtons({ iconOnly }: { iconOnly?: boolean }) {
  const { setOpen, setCurrentClient } = useClientsContext()

  const handleAddClient = () => {
    setCurrentClient(null)
    setOpen(true)
  }

  if (iconOnly) {
    return (
      <Button onClick={handleAddClient} size='icon'>
        <Plus className='size-4' />
      </Button>
    )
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
