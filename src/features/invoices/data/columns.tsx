import { type ColumnDef } from '@tanstack/react-table'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { Invoice } from '@/lib/types'
import { StatusBadge } from '@/components/ui/status-badge'
import { DataTableColumnHeader } from '@/components/data-table'

interface ColumnActions {
  onEdit: (q: Invoice) => void
  onDelete: () => void
  onView: (q: Invoice) => void
  onDuplicate: () => void
  onRecordPayment: (q: Invoice) => void
  onDownloadPdf: () => void
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(_actions: ColumnActions): ColumnDef<Invoice>[] {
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
        <div className='flex flex-col gap-0.5'>
          <span className='font-medium'>{row.original.client_name}</span>
          <span className='text-sm text-muted-foreground'>
            {row.original.client_email}
          </span>
        </div>
      ),
      enableSorting: true,
    },
    {
      accessorKey: 'total',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Amount' />
      ),
      cell: ({ row }) => {
        const currency = row.original.currency ?? 'USD'
        return formatCurrency(row.getValue('total'), currency)
      },
      enableSorting: true,
    },
    {
      accessorKey: 'amount_due',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Amount Due' />
      ),
      cell: ({ row }) => {
        const currency = row.original.currency ?? 'USD'
        const due = row.original.amount_due
        return (
          <span
            className={
              due > 0 ? 'font-medium text-destructive' : 'text-muted-foreground'
            }
          >
            {due > 0 ? formatCurrency(due, currency) : 'Paid'}
          </span>
        )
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
      accessorKey: 'due_date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Due Date' />
      ),
      cell: ({ row }) => formatDate(row.getValue('due_date')),
      enableSorting: true,
    },
    {
      accessorKey: 'issue_date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Issue Date' />
      ),
      cell: ({ row }) => formatDate(row.getValue('issue_date')),
      enableSorting: true,
    },
  ]
}
