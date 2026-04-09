import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function InvoicesPrimaryButtons() {
  return (
    <div className='flex items-center gap-2'>
      <Button asChild>
        <Link to='/invoices/new'>
          <Plus className='me-1 size-4' />
          New Invoice
        </Link>
      </Button>
    </div>
  )
}
