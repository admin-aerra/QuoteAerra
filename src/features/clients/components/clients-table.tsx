import { useEffect, useState, useMemo, useCallback } from 'react'
import {
  type ColumnDef,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { MoreHorizontal, Pencil, Trash2, Eye } from 'lucide-react'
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
import { getClientColumns } from '../data/columns'
import { type ClientData, useClients } from '../hooks/use-clients'
import { useClientsContext } from './clients-provider'

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
]

// Actions column factory
function getActionsColumn<T extends { id: string; name: string }>(
  onView: (item: T) => void,
  onEdit: (item: T) => void,
  onDelete: (item: T) => void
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
            <DropdownMenuItem onClick={() => onEdit(item)}>
              <Pencil className='me-2 h-4 w-4' />
              Edit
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

export function ClientsTable() {
  const { setOpen, setCurrentClient, setDeleteOpen } = useClientsContext()
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  const { data, isLoading } = useClients({
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
    search: globalFilter || undefined,
    status: statusFilter,
  })

  const clients = useMemo(() => data?.data ?? [], [data?.data])
  const totalRows = data?.count ?? 0

  const handleView = useCallback(
    (item: ClientData) => {
      setCurrentClient(item as import('@/lib/types').Client)
      setOpen(true)
    },
    [setCurrentClient, setOpen]
  )

  const handleEdit = useCallback(
    (item: ClientData) => {
      setCurrentClient(item as import('@/lib/types').Client)
      setOpen(true)
    },
    [setCurrentClient, setOpen]
  )

  const handleDelete = useCallback(
    (item: ClientData) => {
      setCurrentClient(item as import('@/lib/types').Client)
      setDeleteOpen(true)
    },
    [setCurrentClient, setDeleteOpen]
  )

  const columns = useMemo(
    () => [
      ...getClientColumns<ClientData>(),
      getActionsColumn<ClientData>(handleView, handleEdit, handleDelete),
    ],
    [handleView, handleEdit, handleDelete]
  )

  const table = useReactTable({
    data: clients,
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
        searchPlaceholder='Search clients...'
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
                    onDoubleClick={() => handleEdit(row.original)}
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
                    No clients found.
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
