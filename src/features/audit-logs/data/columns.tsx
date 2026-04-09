import { type ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal, Eye } from 'lucide-react'
import { formatDate } from '@/lib/formatters'
import type { AuditLog } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/ui/status-badge'
import { DataTableColumnHeader } from '@/components/data-table'

const ENTITY_COLORS: Record<string, string> = {
  quotation: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  invoice: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  client:
    'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  payment:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  credit_note: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
}

interface AuditLogActionsProps {
  log: AuditLog
  onView: () => void
}

function AuditLogActions({ log: _log, onView }: AuditLogActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <MoreHorizontal className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={onView}>
          <Eye className='me-2 h-4 w-4' /> View Details
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface ColumnActions {
  onView: (log: AuditLog) => void
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(actions: ColumnActions): ColumnDef<AuditLog>[] {
  return [
    {
      accessorKey: 'created_at',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Date' />
      ),
      cell: ({ row }) => (
        <div className='flex flex-col'>
          <span className='text-sm font-medium'>
            {formatDate(row.getValue('created_at'), 'dd MMM yyyy')}
          </span>
          <span className='text-xs text-muted-foreground'>
            {formatDate(row.getValue('created_at'), 'HH:mm')}
          </span>
        </div>
      ),
      enableSorting: true,
    },
    {
      accessorKey: 'user_name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='User' />
      ),
      cell: ({ row }) => (
        <div className='flex flex-col'>
          <span className='text-sm font-medium'>{row.original.user_name}</span>
          <span className='text-xs text-muted-foreground'>
            {row.original.user_email}
          </span>
        </div>
      ),
      enableSorting: true,
    },
    {
      accessorKey: 'action',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Action' />
      ),
      cell: ({ row }) => <StatusBadge status={row.getValue('action')} />,
      filterFn: (row, id, value) => {
        return (value as string[]).includes(row.getValue(id) as string)
      },
      enableSorting: true,
    },
    {
      accessorKey: 'entity_type',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Entity' />
      ),
      cell: ({ row }) => {
        const type = row.getValue('entity_type') as string
        const number = row.original.entity_number
        return (
          <div className='flex items-center gap-2'>
            <Badge className={ENTITY_COLORS[type] ?? ''}>{type}</Badge>
            {number && <span className='font-mono text-sm'>{number}</span>}
          </div>
        )
      },
      filterFn: (row, id, value) => {
        return (value as string[]).includes(row.getValue(id) as string)
      },
      enableSorting: true,
    },
    {
      accessorKey: 'details',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Details' />
      ),
      cell: ({ row }) => (
        <span className='max-w-[300px] truncate text-sm'>
          {row.getValue('details') ?? '—'}
        </span>
      ),
      enableSorting: false,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <AuditLogActions
          log={row.original}
          onView={() => actions.onView(row.original)}
        />
      ),
      enableHiding: false,
    },
  ]
}
