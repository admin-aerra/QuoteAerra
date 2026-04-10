import { useState } from 'react'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { AuditLogDetailDialog } from './components/audit-log-detail-dialog'
import { AuditLogsTable } from './components/audit-logs-table'
import type { AuditLogEntry } from './hooks/use-audit-logs'

export function AuditLogs() {
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const handleViewDetails = (log: AuditLogEntry) => {
    setSelectedLog(log)
    setDetailOpen(true)
  }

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
          <h2 className='text-2xl font-bold tracking-tight'>Audit Logs</h2>
          <p className='text-muted-foreground'>
            Track all activity across your QMaker account.
          </p>
        </div>

        <AuditLogsTable onViewDetails={handleViewDetails} />
      </Main>

      <AuditLogDetailDialog
        log={selectedLog}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </>
  )
}
