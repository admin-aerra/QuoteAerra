import { Loader2 } from 'lucide-react'
import type { Invoice } from '@/lib/types'
import { ConfigDrawer } from '@/components/config-drawer'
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

        {isLoading ? (
          <div className='flex h-[450px] w-full items-center justify-center'>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        ) : (
          <>
            <AgingSummaryCards invoices={invoices} />
            <AgingReportTable invoices={invoices} />
          </>
        )}
      </Main>
    </>
  )
}
