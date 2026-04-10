import { ArrowLeft, Pencil, Trash2, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { CreditNote } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/ui/status-badge'

interface CreditNoteDetailProps {
  creditNote: CreditNote
  onBack: () => void
  onEdit: () => void
}

export function CreditNoteDetail({
  creditNote,
  onBack,
  onEdit,
}: CreditNoteDetailProps) {
  return (
    <>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <Button variant='ghost' size='icon' onClick={onBack}>
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <div>
          <div className='flex items-center gap-2'>
            <h2 className='text-2xl font-bold tracking-tight'>
              {creditNote.number}
            </h2>
            <StatusBadge status={creditNote.status} />
          </div>
          <p className='text-sm text-muted-foreground'>
            Credit for {creditNote.client_name} &middot; Invoice{' '}
            {creditNote.invoice_number}
          </p>
        </div>
        <div className='ms-auto flex items-center gap-2'>
          {creditNote.status === 'draft' && (
            <Button variant='outline' onClick={onEdit}>
              <Pencil className='me-1 h-4 w-4' /> Edit
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' size='icon'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem
                onClick={() => toast.info('Download credit note PDF')}
              >
                Download PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => toast.info('Send credit note to client')}
              >
                Send to Client
              </DropdownMenuItem>
              {creditNote.status === 'issued' && (
                <DropdownMenuItem
                  onClick={() => toast.info('Apply credit note to invoice')}
                >
                  Apply to Invoice
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant='destructive'
                onClick={() => toast.info('Delete credit note')}
              >
                <Trash2 className='me-2 h-4 w-4' /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator className='my-6' />

      {/* Info Cards */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Client</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='font-medium'>{creditNote.client_name}</p>
            <p className='text-sm text-muted-foreground'>
              Invoice: {creditNote.invoice_number}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold text-destructive'>
              {formatCurrency(creditNote.amount, creditNote.currency ?? 'USD')}
            </p>
            <p className='text-sm text-muted-foreground'>Credit amount</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium'>Dates</CardTitle>
          </CardHeader>
          <CardContent className='space-y-1'>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Created</span>
              <span>{formatDate(creditNote.created_at)}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Updated</span>
              <span>{formatDate(creditNote.updated_at)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reason */}
      <Card>
        <CardHeader>
          <CardTitle>Reason</CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-sm'>{creditNote.reason}</p>
        </CardContent>
      </Card>

      {/* Notes */}
      {creditNote.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
            <CardDescription>
              Additional details about this credit note.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>{creditNote.notes}</p>
          </CardContent>
        </Card>
      )}
    </>
  )
}
