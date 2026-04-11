import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  type SortingState,
  type VisibilityState,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { toast } from 'sonner'
import type { CreditNote } from '@/lib/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTablePagination, DataTableToolbar } from '@/components/data-table'
import { DataTable } from '@/components/data-table/data-table'
import { createColumns } from '../data/columns'
import { useCreditNotes } from '../hooks/use-credit-notes'

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Issued', value: 'issued' },
  { label: 'Applied', value: 'applied' },
  { label: 'Cancelled', value: 'cancelled' },
]

export function CreditNotesTable() {
  const navigate = useNavigate()
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  // Derive status filter from column filters
  const statusFilter = columnFilters.find((f) => f.id === 'status')
  const statusValue = statusFilter
    ? (statusFilter.value as string | null)
    : null

  const { data, isLoading } = useCreditNotes({
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
    status: statusValue,
  })

  const creditNotes: CreditNote[] = (data?.data ?? []) as CreditNote[]
  const totalRows = data?.count ?? 0

  const columns = createColumns({
    onEdit: (c) => {
      if (c.status === 'draft') {
        navigate({ to: `/credit-notes/${c.id}/edit` })
      } else {
        toast.info('Only draft credit notes can be edited')
      }
    },
    onDelete: () => {
      toast.info('Delete credit note')
    },
    onView: (c) => {
      navigate({ to: `/credit-notes/${c.id}` })
    },
    onDuplicate: () => {
      navigate({ to: '/credit-notes/new' })
      toast.success('Credit note duplicated')
    },
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: creditNotes,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    manualPagination: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  if (isLoading) {
    return (
      <div className='flex flex-1 flex-col gap-4'>
        <div className='rounded-md border p-8 text-center text-sm text-muted-foreground'>
          Loading credit notes...
        </div>
      </div>
    )
  }

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <DataTableToolbar
        table={table}
        searchPlaceholder='Search credit notes...'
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
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  onDoubleClick={() =>
                    navigate({ to: `/credit-notes/${row.original.id}` })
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
                  No credit notes found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DataTable>
      <DataTablePagination table={table} />
    </div>
  )
}
