import type { Invoice } from '@/lib/types'
import { Table, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ConfigDrawer } from '@/components/config-drawer'
import { DataTableSkeleton } from '@/components/data-table'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { AgingReportTable } from './aging-report-table'
import { AgingSummaryCards } from './aging-summary-cards'

export function AgingReport() {
  const { data, isLoading } = useInvoices({ pageSize: 1000 })
  const invoices = (data?.data ?? []) as unknown as Invoice[]

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Aging Report</h2>
          <p className='text-muted-foreground'>
            Accounts receivable aging overview for unpaid invoices.
          </p>
        </div>

        <AgingSummaryCards invoices={invoices} isLoading={isLoading} />
        {isLoading ? (
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <h3 className='w-32 animate-pulse rounded bg-accent text-lg font-semibold text-transparent'>
                Loading
              </h3>
            </div>
            <div className='overflow-x-auto rounded-md border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead className='text-right'>Amount Due</TableHead>
                    <TableHead className='text-right'>Due Date</TableHead>
                    <TableHead className='text-right'>Days Overdue</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <DataTableSkeleton columnCount={6} />
              </Table>
            </div>
          </div>
        ) : (
          <AgingReportTable invoices={invoices} />
        )}
      </Main>
    </>
  )
}
