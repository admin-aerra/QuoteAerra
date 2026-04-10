import { type ColumnDef } from '@tanstack/react-table'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { RecurringInvoice } from '@/lib/types'
import { StatusBadge } from '@/components/ui/status-badge'
import { DataTableColumnHeader } from '@/components/data-table'

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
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
  _actions: ColumnActions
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
      cell: ({ row }) => {
        const currency =
          ((row.original as unknown as Record<string, unknown>)
            .currency as string) ?? 'USD'
        return formatCurrency(row.getValue('total'), currency)
      },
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
  ]
}
