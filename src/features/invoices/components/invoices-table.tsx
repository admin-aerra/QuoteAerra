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
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Copy,
  CreditCard,
  Download,
} from 'lucide-react'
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
import { type InvoiceData, useInvoices } from '../hooks/use-invoices'

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Sent', value: 'sent' },
  { label: 'Paid', value: 'paid' },
  { label: 'Partial', value: 'partial' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Refunded', value: 'refunded' },
]

function getActionsColumn<T extends { id: string; status: string }>(
  onView: (item: T) => void,
  onEdit: (item: T) => void,
  onDelete: (item: T) => void,
  onDuplicate: (item: T) => void,
  onRecordPayment: (item: T) => void,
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
            {item.status !== 'paid' && item.status !== 'cancelled' && (
              <DropdownMenuItem onClick={() => onRecordPayment(item)}>
                <CreditCard className='me-2 h-4 w-4' />
                Record Payment
              </DropdownMenuItem>
            )}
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

export function InvoicesTable() {
  const navigate = useNavigate()
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  const { data, isLoading, isFetching } = useInvoices({
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
    search: globalFilter || undefined,
    status: statusFilter,
  })

  const invoices = useMemo(() => data?.data ?? [], [data?.data])
  const totalRows = data?.count ?? 0

  const handleView = useCallback(
    (item: InvoiceData) => {
      navigate({ to: `/invoices/${item.id}` })
    },
    [navigate]
  )

  const handleEdit = useCallback(
    (item: InvoiceData) => {
      if (item.status === 'draft') {
        navigate({ to: `/invoices/${item.id}/edit` })
      }
    },
    [navigate]
  )

  const handleDelete = useCallback((_item: InvoiceData) => {
    // TODO: Open delete dialog
  }, [])

  const handleDuplicate = useCallback(
    (_item: InvoiceData) => {
      navigate({ to: '/invoices/new' })
    },
    [navigate]
  )

  const handleRecordPayment = useCallback(
    (item: InvoiceData) => {
      navigate({ to: `/invoices/${item.id}/payment` })
    },
    [navigate]
  )

  const handleDownloadPdf = useCallback((_item: InvoiceData) => {
    // TODO: PDF download
  }, [])

  const columns = useMemo<ColumnDef<InvoiceData>[]>(
    () => [
      ...(createColumns({
        onEdit: (q) => {
          const item = invoices.find((i) => i.id === (q as { id: string }).id)
          if (item) handleEdit(item)
        },
        onDelete: () => handleDelete({} as InvoiceData),
        onView: (q) => {
          const item = invoices.find((i) => i.id === (q as { id: string }).id)
          if (item) handleView(item)
        },
        onDuplicate: () => handleDuplicate({} as InvoiceData),
        onRecordPayment: () => handleRecordPayment({} as InvoiceData),
        onDownloadPdf: () => handleDownloadPdf({} as InvoiceData),
      }) as ColumnDef<InvoiceData>[]),
      getActionsColumn<InvoiceData>(
        handleView,
        handleEdit,
        handleDelete,
        handleDuplicate,
        handleRecordPayment,
        handleDownloadPdf
      ),
    ],
    [
      invoices,
      handleView,
      handleEdit,
      handleDelete,
      handleDuplicate,
      handleRecordPayment,
      handleDownloadPdf,
    ]
  )

  const table = useReactTable({
    data: invoices,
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
        searchPlaceholder='Search invoices...'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: statusOptions,
          },
        ]}
      />

      {isFetching && !isLoading && (
        <div className='flex items-center justify-center gap-2 text-sm text-muted-foreground'>
          <Loader2 className='h-4 w-4 animate-spin' />
          Refreshing...
        </div>
      )}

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
                      navigate({ to: `/invoices/${row.original.id}` })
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
                    No invoices found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          )}
        </Table>
      </DataTable>
      <DataTablePagination table={table} />
    </div>
  )
}
