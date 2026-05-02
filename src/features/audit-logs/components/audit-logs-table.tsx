import { useEffect, useState, useMemo } from 'react'
import {
  type ColumnDef,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Loader2 } from 'lucide-react'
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
import { useAuditLogs, type AuditLogEntry } from '../hooks/use-audit-logs'

const ENTITY_OPTIONS = [
  { label: 'Quotation', value: 'quotation' },
  { label: 'Invoice', value: 'invoice' },
  { label: 'Client', value: 'client' },
  { label: 'Payment', value: 'payment' },
  { label: 'Credit Note', value: 'credit_note' },
]

const ACTION_OPTIONS = [
  { label: 'Created', value: 'created' },
  { label: 'Updated', value: 'updated' },
  { label: 'Deleted', value: 'deleted' },
  { label: 'Sent', value: 'sent' },
  { label: 'Viewed', value: 'viewed' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Paid', value: 'paid' },
  { label: 'Shared', value: 'shared' },
  { label: 'Downloaded', value: 'downloaded' },
]

interface AuditLogsTableProps {
  onViewDetails: (log: AuditLogEntry) => void
}

export function AuditLogsTable({ onViewDetails }: AuditLogsTableProps) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [entityFilter, setEntityFilter] = useState<string | null>(null)
  const [actionFilter, setActionFilter] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 15 })

  const [columnFilters, setColumnFilters] = useState<
    Array<{ id: string; value: unknown }>
  >([])

  const { data, isLoading, isFetching, error } = useAuditLogs({
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
    entityType: entityFilter,
    action: actionFilter,
  })

  const logs = useMemo(() => data?.data ?? [], [data?.data])
  const totalRows = data?.count ?? 0

  const columns = useMemo<ColumnDef<AuditLogEntry>[]>(
    () => [
      ...(createColumns({
        onView: onViewDetails,
      }) as ColumnDef<AuditLogEntry>[]),
    ],
    [onViewDetails]
  )

  const table = useReactTable({
    data: logs,
    columns,
    manualPagination: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalRows / pagination.pageSize),
    state: {
      columnVisibility,
      rowSelection,
      pagination,
      columnFilters,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
  })

  useEffect(() => {
    const entityVal = table.getColumn('entity_type')?.getFilterValue() as
      | string
      | undefined
    setEntityFilter(entityVal || null)
  }, [columnFilters, table])

  useEffect(() => {
    const actionVal = table.getColumn('action')?.getFilterValue() as
      | string
      | undefined
    setActionFilter(actionVal || null)
  }, [columnFilters, table])
  if (error) {
    return (
      <div className='flex flex-1 items-center justify-center'>
        <div className='text-center'>
          <p className='text-sm text-destructive'>
            Failed to load audit logs. Please try again.
          </p>
          <p className='mt-2 text-xs text-muted-foreground'>
            {(error as Error).message}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <DataTableToolbar
        table={table}
        filters={[
          {
            columnId: 'entity_type',
            title: 'Entity Type',
            options: ENTITY_OPTIONS,
          },
          { columnId: 'action', title: 'Action', options: ACTION_OPTIONS },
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
                    No audit logs found.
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
