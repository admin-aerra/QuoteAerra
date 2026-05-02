import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { InvoicesPrimaryButtons } from './invoices-primary-buttons'
import { InvoicesTable } from './invoices-table'

export function Invoices() {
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

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex items-end justify-between gap-2'>
          <div className='flex flex-1 flex-col gap-2'>
            <div className='flex items-center justify-between gap-2'>
              <div className='flex flex-col gap-1'>
                <h2 className='text-2xl font-bold tracking-tight'>Invoices</h2>
                <p className='text-muted-foreground'>
                  Create, manage, and track business invoices.
                </p>
              </div>
              <div className='sm:hidden'>
                <InvoicesPrimaryButtons iconOnly />
              </div>
            </div>
          </div>
          <div className='hidden sm:block'>
            <InvoicesPrimaryButtons />
          </div>
        </div>
        <InvoicesTable />
      </Main>
    </>
  )
}
