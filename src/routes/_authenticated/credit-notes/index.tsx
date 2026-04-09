import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { CreditNotesPrimaryButtons } from '@/features/credit-notes/components/credit-notes-primary-buttons'
import { CreditNotesTable } from '@/features/credit-notes/components/credit-notes-table'
import { creditNotes } from '@/features/credit-notes/data/mock-data'

const searchSchema = z.object({
  page: z.coerce.number().optional(),
  per_page: z.coerce.number().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
})

export function CreditNotes() {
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
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Credit Notes</h2>
            <p className='text-muted-foreground'>
              Manage credit notes for invoices and refunds.
            </p>
          </div>
          <CreditNotesPrimaryButtons />
        </div>
        <CreditNotesTable data={creditNotes} />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/credit-notes/')({
  component: CreditNotes,
  validateSearch: searchSchema,
})
