import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function QuotationsPrimaryButtons() {
  return (
    <div className='flex items-center gap-2'>
      <Button asChild>
        <Link to='/quotations/new'>
          <Plus className='me-1 size-4' />
          New Quotation
        </Link>
      </Button>
    </div>
  )
}
