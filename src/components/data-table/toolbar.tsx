import { Cross2Icon } from '@radix-ui/react-icons'
import { type Table } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DataTableFacetedFilter } from './faceted-filter'
import { DataTableViewOptions } from './view-options'

type DataTableToolbarProps<TData> = {
  table: Table<TData>
  searchPlaceholder?: string
  searchKey?: string
  filters?: {
    columnId: string
    title: string
    options: {
      label: string
      value: string
      icon?: React.ComponentType<{ className?: string }>
    }[]
  }[]
}

export function DataTableToolbar<TData>({
  table,
  searchPlaceholder = 'Filter...',
  searchKey,
  filters = [],
}: DataTableToolbarProps<TData>) {
  const isFiltered =
    table.getState().columnFilters.length > 0 || table.getState().globalFilter

  return (
    <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
      {/* Search and filters stack on mobile */}
      <div className='flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:space-x-2'>
        {/* Search input - full width on mobile */}
        <div className='w-full min-w-10/44 sm:w-auto sm:max-w-sm sm:flex-1'>
          {searchKey ? (
            <Input
              placeholder={searchPlaceholder}
              value={
                (table.getColumn(searchKey)?.getFilterValue() as string) ?? ''
              }
              onChange={(event) =>
                table.getColumn(searchKey)?.setFilterValue(event.target.value)
              }
              className='h-9 min-h-9 w-full'
            />
          ) : (
            <Input
              placeholder={searchPlaceholder}
              value={table.getState().globalFilter ?? ''}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className='h-9 min-h-9 w-full'
            />
          )}
        </div>

        {/* Filter buttons - wrap on mobile */}
        <div className='flex w-full flex-wrap items-center-safe justify-between gap-2'>
          <div className='flex gap-2'>
            {filters.map((filter) => {
              const column = table.getColumn(filter.columnId)
              if (!column) return null
              return (
                <DataTableFacetedFilter
                  key={filter.columnId}
                  column={column}
                  title={filter.title}
                  options={filter.options}
                />
              )
            })}
            {isFiltered && (
              <Button
                variant='ghost'
                onClick={() => {
                  table.resetColumnFilters()
                  table.setGlobalFilter('')
                }}
                className='h-9 min-h-9 px-3'
              >
                Reset
                <Cross2Icon className='ms-2 size-4' />
              </Button>
            )}
          </div>

          {/* View options - right-aligned on desktop, inline on mobile */}
          <div className='sm:ms-auto'>
            <DataTableViewOptions table={table} />
          </div>
        </div>
      </div>
    </div>
  )
}
