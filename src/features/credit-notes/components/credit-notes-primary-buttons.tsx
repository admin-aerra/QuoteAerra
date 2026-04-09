import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function CreditNotesPrimaryButtons() {
  return (
    <div className='flex items-center gap-2'>
      <Button asChild>
        <Link to='/credit-notes/new'>
          <Plus className='me-1 size-4' />
          New Credit Note
        </Link>
      </Button>
    </div>
  )
}
