import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function RecurringInvoicesPrimaryButtons() {
  return (
    <div className='flex items-center gap-2'>
      <Button asChild>
        <Link to='/recurring-invoices/new'>
          <Plus className='me-1 size-4' />
          New Recurring Invoice
        </Link>
      </Button>
    </div>
  )
}
