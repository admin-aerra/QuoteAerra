import { createFileRoute } from '@tanstack/react-router'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { AgingReportTable } from '@/features/invoices/components/aging-report-table'
import { AgingSummaryCards } from '@/features/invoices/components/aging-summary-cards'
import { invoices } from '@/features/invoices/data/mock-data'

export function AgingReport() {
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

        {/* Summary Cards */}
        <AgingSummaryCards invoices={invoices} />

        {/* Detailed Aging Table */}
        <AgingReportTable invoices={invoices} />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/invoices/aging/')({
  component: AgingReport,
})
