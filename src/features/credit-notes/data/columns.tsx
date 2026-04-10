import { type ColumnDef } from '@tanstack/react-table'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { CreditNote } from '@/lib/types'
import { StatusBadge } from '@/components/ui/status-badge'
import { DataTableColumnHeader } from '@/components/data-table'

interface ColumnActions {
  onEdit: (c: CreditNote) => void
  onDelete: () => void
  onView: (c: CreditNote) => void
  onDuplicate: () => void
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(
  _actions: ColumnActions
): ColumnDef<CreditNote>[] {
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
      cell: ({ row }) => {
        const currency =
          ((row.original as unknown as Record<string, unknown>)
            .currency as string) ?? 'USD'
        return formatCurrency(row.getValue('amount'), currency)
      },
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
  ]
}
