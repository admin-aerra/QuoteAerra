import { useEffect, useState, useMemo, useCallback } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  type ColumnDef,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Copy,
  Download,
} from 'lucide-react'
import type { Quotation } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DataTablePagination,
  DataTableSkeleton,
  DataTableToolbar,
} from '@/components/data-table'
import { DataTable } from '@/components/data-table/data-table'
import { createColumns } from '../data/columns'
import { type QuotationData, useQuotations } from '../hooks/use-quotations'
import { DeleteQuotationDialog } from './delete-quotation-dialog'

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Sent', value: 'sent' },
  { label: 'Viewed', value: 'viewed' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Expired', value: 'expired' },
  { label: 'Converted', value: 'converted' },
]

// Actions column factory
function getActionsColumn<T extends { id: string; status: string }>(
  onView: (item: T) => void,
  onEdit: (item: T) => void,
  onDelete: (item: T) => void,
  onDuplicate: (item: T) => void,
  onDownloadPdf: (item: T) => void
): ColumnDef<T> {
  return {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const item = row.original
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='h-8 w-8'>
              <MoreHorizontal className='h-4 w-4' />
              <span className='sr-only'>Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuItem onClick={() => onView(item)}>
              <Eye className='me-2 h-4 w-4' />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onEdit(item)}
              disabled={item.status !== 'draft'}
            >
              <Pencil className='me-2 h-4 w-4' />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(item)}>
              <Copy className='me-2 h-4 w-4' />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onDownloadPdf(item)}>
              <Download className='me-2 h-4 w-4' />
              Download PDF
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(item)}
              className='text-destructive focus:text-destructive'
            >
              <Trash2 className='me-2 h-4 w-4' />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
    enableSorting: false,
    enableHiding: false,
  }
}

export function QuotationsTable() {
  const navigate = useNavigate()
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Quotation | null>(null)

  const { data, isLoading } = useQuotations({
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
    search: globalFilter || undefined,
    status: statusFilter,
  })

  const quotations = useMemo(() => data?.data ?? [], [data?.data])
  const totalRows = data?.count ?? 0

  const handleView = useCallback(
    (item: QuotationData) => {
      navigate({ to: `/quotations/${item.id}` })
    },
    [navigate]
  )

  const handleEdit = useCallback(
    (item: QuotationData) => {
      if (item.status === 'draft') {
        navigate({ to: `/quotations/${item.id}/edit` })
      }
    },
    [navigate]
  )

  const handleDelete = useCallback(
    (item: QuotationData) => {
      setDeleteTarget(item as unknown as Quotation)
      setDeleteOpen(true)
    },
    [setDeleteTarget, setDeleteOpen]
  )

  const handleDuplicate = useCallback(
    (_item: QuotationData) => {
      navigate({ to: '/quotations/new' })
    },
    [navigate]
  )

  const handleDownloadPdf = useCallback((item: QuotationData) => {
    window.open(`/quotations/${item.id}/export`, '_blank')
  }, [])

  const columns = useMemo<ColumnDef<QuotationData>[]>(
    () => [
      ...(createColumns({
        onEdit: (q) => {
          const item = quotations.find((i) => i.id === (q as { id: string }).id)
          if (item) handleEdit(item as QuotationData)
        },
        onDelete: (q) => {
          const item = quotations.find((i) => i.id === (q as { id: string }).id)
          if (item) handleDelete(item as QuotationData)
        },
        onView: (q) => {
          const item = quotations.find((i) => i.id === (q as { id: string }).id)
          if (item) handleView(item as QuotationData)
        },
        onDuplicate: () => handleDuplicate({} as QuotationData),
        onDownloadPdf: () => handleDownloadPdf({} as QuotationData),
      }) as ColumnDef<QuotationData>[]),
      getActionsColumn<QuotationData>(
        handleView,
        handleEdit,
        handleDelete,
        handleDuplicate,
        handleDownloadPdf
      ),
    ],
    [
      quotations,
      handleView,
      handleEdit,
      handleDelete,
      handleDuplicate,
      handleDownloadPdf,
    ]
  )

  const table = useReactTable({
    data: quotations,
    columns,
    manualPagination: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    state: {
      columnVisibility,
      rowSelection,
      pagination,
      globalFilter,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
  })

  // Sync table column filters to Supabase status filter
  useEffect(() => {
    const statusFilterValue = table.getColumn('status')?.getFilterValue() as
      | string
      | undefined
    setStatusFilter(statusFilterValue ?? null)
  }, [table])

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <DataTableToolbar
        table={table}
        searchPlaceholder='Search quotations...'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: statusOptions,
          },
        ]}
      />

      <DataTable>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          {isLoading ? (
            <DataTableSkeleton columnCount={columns.length} />
          ) : (
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    onDoubleClick={() =>
                      navigate({ to: `/quotations/${row.original.id}` })
                    }
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className='h-24 text-center'
                  >
                    No quotations found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          )}
        </Table>
      </DataTable>
      <DataTablePagination table={table} />
      <DeleteQuotationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        quotation={deleteTarget}
      />
    </div>
  )
}
