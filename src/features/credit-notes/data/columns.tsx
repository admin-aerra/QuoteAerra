import { type ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2, Eye, Copy, MoreHorizontal } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { CreditNote } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/ui/status-badge'
import { DataTableColumnHeader } from '@/components/data-table'

interface CreditNoteActionsProps {
  creditNote: CreditNote
  onEdit: () => void
  onDelete: () => void
  onView: () => void
  onDuplicate: () => void
}

export function CreditNoteActions({
  creditNote: _creditNote,
  onEdit,
  onDelete,
  onView,
  onDuplicate,
}: CreditNoteActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <MoreHorizontal className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={onView}>
          <Eye className='me-2 h-4 w-4' /> View
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onEdit}>
          <Pencil className='me-2 h-4 w-4' /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDuplicate}>
          <Copy className='me-2 h-4 w-4' /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='destructive' onClick={onDelete}>
          <Trash2 className='me-2 h-4 w-4' /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface ColumnActions {
  onEdit: (c: CreditNote) => void
  onDelete: () => void
  onView: (c: CreditNote) => void
  onDuplicate: () => void
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(actions: ColumnActions): ColumnDef<CreditNote>[] {
  return [
    {
      accessorKey: 'number',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Number' />
      ),
      cell: ({ row }) => (
        <span className='font-medium'>{row.getValue('number')}</span>
      ),
      enableSorting: true,
      enableHiding: false,
    },
    {
      accessorKey: 'invoice_number',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Invoice #' />
      ),
      cell: ({ row }) => (
        <span className='text-sm'>{row.getValue('invoice_number')}</span>
      ),
      enableSorting: true,
    },
    {
      accessorKey: 'client_name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Client' />
      ),
      cell: ({ row }) => (
        <span className='font-medium'>{row.original.client_name}</span>
      ),
      enableSorting: true,
    },
    {
      accessorKey: 'amount',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Amount' />
      ),
      cell: ({ row }) => formatCurrency(row.getValue('amount')),
      enableSorting: true,
    },
    {
      accessorKey: 'reason',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Reason' />
      ),
      cell: ({ row }) => {
        const reason = row.getValue('reason') as string
        return <span className='max-w-[250px] truncate text-sm'>{reason}</span>
      },
      enableSorting: true,
    },
    {
      accessorKey: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Status' />
      ),
      cell: ({ row }) => <StatusBadge status={row.getValue('status')} />,
      filterFn: (row, id, value) => {
        return (value as string[]).includes(row.getValue(id) as string)
      },
      enableSorting: true,
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Date' />
      ),
      cell: ({ row }) => formatDate(row.getValue('created_at')),
      enableSorting: true,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <CreditNoteActions
          creditNote={row.original}
          onEdit={() => actions.onEdit(row.original)}
          onDelete={actions.onDelete}
          onView={() => actions.onView(row.original)}
          onDuplicate={actions.onDuplicate}
        />
      ),
      enableHiding: false,
    },
  ]
}
