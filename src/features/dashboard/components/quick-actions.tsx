import { Link } from '@tanstack/react-router'
import { FileText, Receipt, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>
          Create new documents and manage clients.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
          <Button
            asChild
            variant='outline'
            className='h-auto flex-col gap-2 py-4'
          >
            <Link to='/quotations/new'>
              <FileText className='h-5 w-5' />
              <span>New Quotation</span>
            </Link>
          </Button>
          <Button
            asChild
            variant='outline'
            className='h-auto flex-col gap-2 py-4'
          >
            <Link to='/invoices/new'>
              <Receipt className='h-5 w-5' />
              <span>New Invoice</span>
            </Link>
          </Button>
          <Button
            asChild
            variant='outline'
            className='h-auto flex-col gap-2 py-4'
          >
            <Link to='/clients'>
              <Users className='h-5 w-5' />
              <span>New Client</span>
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
