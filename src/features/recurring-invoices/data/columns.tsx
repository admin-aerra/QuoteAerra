import { type ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2, Eye, Copy, MoreHorizontal, Play } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { RecurringInvoice } from '@/lib/types'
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

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
}

interface RecurringInvoiceActionsProps {
  recurringInvoice: RecurringInvoice
  onEdit: () => void
  onDelete: () => void
  onView: () => void
  onDuplicate: () => void
  onToggleStatus: () => void
}

export function RecurringInvoiceActions({
  recurringInvoice: _recurringInvoice,
  onEdit,
  onDelete,
  onView,
  onDuplicate,
  onToggleStatus,
}: RecurringInvoiceActionsProps) {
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
        <DropdownMenuItem onClick={onToggleStatus}>
          <Play className='me-2 h-4 w-4' /> Toggle Status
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
  onEdit: (r: RecurringInvoice) => void
  onDelete: () => void
  onView: (r: RecurringInvoice) => void
  onDuplicate: () => void
  onToggleStatus: (r: RecurringInvoice) => void
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(
  actions: ColumnActions
): ColumnDef<RecurringInvoice>[] {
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
      accessorKey: 'total',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Amount' />
      ),
      cell: ({ row }) => formatCurrency(row.getValue('total')),
      enableSorting: true,
    },
    {
      accessorKey: 'frequency',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Frequency' />
      ),
      cell: ({ row }) => {
        const freq = row.getValue('frequency') as string
        return (
          <span className='capitalize'>{FREQUENCY_LABELS[freq] ?? freq}</span>
        )
      },
      filterFn: (row, id, value) => {
        return (value as string[]).includes(row.getValue(id) as string)
      },
      enableSorting: true,
    },
    {
      accessorKey: 'next_due_date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Next Due' />
      ),
      cell: ({ row }) => formatDate(row.getValue('next_due_date')),
      enableSorting: true,
    },
    {
      accessorKey: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Status' />
      ),
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        return <StatusBadge status={status} />
      },
      filterFn: (row, id, value) => {
        return (value as string[]).includes(row.getValue(id) as string)
      },
      enableSorting: true,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <RecurringInvoiceActions
          recurringInvoice={row.original}
          onEdit={() => actions.onEdit(row.original)}
          onDelete={actions.onDelete}
          onView={() => actions.onView(row.original)}
          onDuplicate={actions.onDuplicate}
          onToggleStatus={() => actions.onToggleStatus(row.original)}
        />
      ),
      enableHiding: false,
    },
  ]
}
