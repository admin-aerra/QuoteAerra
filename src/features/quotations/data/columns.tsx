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

// Fallback for rows saved before the builder synced client names:
// reads the cover section's clientName out of the sections JSON.
// 'Untitled Client' is a legacy placeholder — treat it as empty so the
// linked client (sections JSON) is shown instead.
function isPlaceholderName(name: unknown): boolean {
  return (
    typeof name !== 'string' ||
    name.trim() === '' ||
    name.trim() === 'Untitled Client'
  )
}

function getDisplayClientName(
  clientName: unknown,
  sections: unknown
): string {
  if (!isPlaceholderName(clientName)) return (clientName as string).trim()
  return getCoverClientName(sections) || '—'
}

// Fallback for rows saved before the builder synced client names:
function getCoverClientName(sections: unknown): string | null {
  if (!Array.isArray(sections)) return null
  for (const section of sections) {
    if (
      typeof section === 'object' &&
      section !== null &&
      (section as { type?: unknown }).type === 'cover'
    ) {
      const content = (section as { content?: unknown }).content
      if (typeof content === 'object' && content !== null) {
        const name = (content as { clientName?: unknown }).clientName
        if (typeof name === 'string' && name.trim() !== '') return name.trim()
      }
    }
  }
  return null
}

// eslint-disable-next-line react-refresh/only-export-components
export function createColumns(_p0: {
  onEdit: (q: unknown) => void
  onDelete: (q: unknown) => void
  onView: (q: unknown) => void
  onDuplicate: () => void
  onDownloadPdf: () => void
}): ColumnDef<Quotation>[] {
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
          <span className='font-medium'>
            {getDisplayClientName(
              row.original.client_name,
              row.original.sections
            )}
          </span>
          {row.original.client_email ? (
            <span className='text-sm text-muted-foreground'>
              {row.original.client_email}
            </span>
          ) : null}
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
        const raw = row.getValue('total') as number | null | undefined
        const amount =
          typeof raw === 'number' && Number.isFinite(raw) ? raw : 0
        try {
          return formatCurrency(amount, currency || 'USD')
        } catch {
          return formatCurrency(amount, 'USD')
        }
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
  ]
}
