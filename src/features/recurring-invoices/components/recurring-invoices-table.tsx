/* eslint-disable react-hooks/incompatible-library */
import { useCallback, useEffect, useMemo, useState } from 'react'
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
  Pause,
  Play,
} from 'lucide-react'
import { toast } from 'sonner'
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
import {
  type RecurringInvoiceData,
  useRecurringInvoices,
  useToggleRecurringInvoiceStatus,
  useDeleteRecurringInvoice,
} from '../hooks/use-recurring-invoices'

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
]

const frequencyOptions = [
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Yearly', value: 'yearly' },
]

function getActionsColumn<T extends { id: string; status: string }>(
  onView: (item: T) => void,
  onEdit: (item: T) => void,
  onDelete: (item: T) => void,
  onDuplicate: (item: T) => void,
  onToggleStatus: (item: T) => void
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
              disabled={item.status === 'active'}
            >
              <Pencil className='me-2 h-4 w-4' />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(item)}>
              <Copy className='me-2 h-4 w-4' />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onToggleStatus(item)}>
              {item.status === 'active' ? (
                <>
                  <Pause className='me-2 h-4 w-4' /> Pause
                </>
              ) : (
                <>
                  <Play className='me-2 h-4 w-4' /> Activate
                </>
              )}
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

export function RecurringInvoicesTable() {
  const navigate = useNavigate()
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  const { data, isLoading, isFetching } = useRecurringInvoices({
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
    status: statusFilter,
  })

  const toggleStatusMutation = useToggleRecurringInvoiceStatus()
  const deleteMutation = useDeleteRecurringInvoice()

  const items = useMemo(() => data?.data ?? [], [data?.data])
  const totalRows = data?.count ?? 0

  const handleView = useCallback(
    (item: RecurringInvoiceData) => {
      navigate({ to: `/recurring-invoices/${item.id}` })
    },
    [navigate]
  )

  const handleEdit = useCallback(
    (item: RecurringInvoiceData) => {
      if (item.status === 'active') {
        toast.info('Pause before editing an active recurring invoice')
      } else {
        navigate({ to: `/recurring-invoices/${item.id}/edit` })
      }
    },
    [navigate]
  )

  const handleDelete = useCallback(
    (item: RecurringInvoiceData) => {
      deleteMutation.mutate(item.id)
    },
    [deleteMutation]
  )

  const handleDuplicate = useCallback(
    (_item: RecurringInvoiceData) => {
      navigate({ to: '/recurring-invoices/new' })
      toast.success('Recurring invoice duplicated')
    },
    [navigate]
  )

  const handleToggleStatus = useCallback(
    (item: RecurringInvoiceData) => {
      toggleStatusMutation.mutate({
        id: item.id,
        currentStatus: item.status,
      })
    },
    [toggleStatusMutation]
  )

  const columns = useMemo<ColumnDef<RecurringInvoiceData>[]>(
    () => [
      ...(createColumns({
        onEdit: (q) => {
          const item = items.find((i) => i.id === (q as { id: string }).id)
          if (item) handleEdit(item as RecurringInvoiceData)
        },
        onDelete: () => handleDelete({} as RecurringInvoiceData),
        onView: (q) => {
          const item = items.find((i) => i.id === (q as { id: string }).id)
          if (item) handleView(item as RecurringInvoiceData)
        },
        onDuplicate: () => handleDuplicate({} as RecurringInvoiceData),
        onToggleStatus: () => handleToggleStatus({} as RecurringInvoiceData),
      }) as ColumnDef<RecurringInvoiceData>[]),
      getActionsColumn<RecurringInvoiceData>(
        handleView,
        handleEdit,
        handleDelete,
        handleDuplicate,
        handleToggleStatus
      ),
    ],
    [
      items,
      handleEdit,
      handleDelete,
      handleView,
      handleDuplicate,
      handleToggleStatus,
    ]
  )

  const table = useReactTable({
    data: items,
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

  const columnFilters = table.getState().columnFilters
  useEffect(() => {
    const statusFilterValue = table.getColumn('status')?.getFilterValue() as
      | string
      | undefined
    setStatusFilter(statusFilterValue ?? null)
  }, [columnFilters, table])

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <DataTableToolbar
        table={table}
        searchPlaceholder='Search recurring invoices...'
        filters={[
          { columnId: 'status', title: 'Status', options: statusOptions },
          {
            columnId: 'frequency',
            title: 'Frequency',
            options: frequencyOptions,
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
                      navigate({ to: `/recurring-invoices/${row.original.id}` })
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
                    No recurring invoices found.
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
