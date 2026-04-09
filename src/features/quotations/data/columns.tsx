import { type ColumnDef } from '@tanstack/react-table'
import {
  Pencil,
  Trash2,
  Eye,
  Download,
  Copy,
  MoreHorizontal,
} from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { Quotation } from '@/lib/types'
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

interface QuotationActionsProps {
  quotation: Quotation
  onEdit: () => void
  onDelete: () => void
  onView: () => void
  onDuplicate: () => void
  onDownloadPdf: () => void
}

export function QuotationActions({
  quotation: _quotation,
  onEdit,
  onDelete,
  onView,
  onDuplicate,
  onDownloadPdf,
}: QuotationActionsProps) {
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
        <DropdownMenuItem onClick={onDownloadPdf}>
          <Download className='me-2 h-4 w-4' /> Download PDF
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
  onEdit: (q: Quotation) => void
  onDelete: (q: Quotation) => void
  onView: (q: Quotation) => void
  onDuplicate: (q: Quotation) => void
  onDownloadPdf: (q: Quotation) => void
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(actions: ColumnActions): ColumnDef<Quotation>[] {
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
      cell: ({ row }) => formatCurrency(row.getValue('total')),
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
      accessorKey: 'issue_date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Issue Date' />
      ),
      cell: ({ row }) => formatDate(row.getValue('issue_date')),
      enableSorting: true,
    },
    {
      accessorKey: 'valid_until',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Valid Until' />
      ),
      cell: ({ row }) => formatDate(row.getValue('valid_until')),
      enableSorting: true,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <QuotationActions
          quotation={row.original}
          onEdit={() => actions.onEdit(row.original)}
          onDelete={() => actions.onDelete(row.original)}
          onView={() => actions.onView(row.original)}
          onDuplicate={() => actions.onDuplicate(row.original)}
          onDownloadPdf={() => actions.onDownloadPdf(row.original)}
        />
      ),
      enableHiding: false,
    },
  ]
}
