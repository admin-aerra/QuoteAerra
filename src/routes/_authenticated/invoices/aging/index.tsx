import { createFileRoute } from '@tanstack/react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { AgingReportTable } from '@/features/invoices/components/aging-report-table'
import { AgingSummaryCards } from '@/features/invoices/components/aging-summary-cards'
import { useInvoices } from '@/features/invoices/hooks/use-invoices'

export function AgingReport() {
  const { data, isLoading } = useInvoices({ pageSize: 1000 })
  const invoices = data?.data ?? []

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

        {isLoading ? (
          <>
            <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className='h-28 w-full rounded-xl' />
              ))}
            </div>
            <Skeleton className='h-96 w-full rounded-xl' />
          </>
        ) : (
          <>
            {/* Summary Cards */}
            <AgingSummaryCards invoices={invoices} />

            {/* Detailed Aging Table */}
            <AgingReportTable invoices={invoices} />
          </>
        )}
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/invoices/aging/')({
  component: AgingReport,
})
