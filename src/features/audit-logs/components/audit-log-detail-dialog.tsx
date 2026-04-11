import { formatDate } from '@/lib/formatters'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/ui/status-badge'
import type { AuditLogEntry } from '../hooks/use-audit-logs'

interface AuditLogDetailDialogProps {
  log: AuditLogEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AuditLogDetailDialog({
  log,
  open,
  onOpenChange,
}: AuditLogDetailDialogProps) {
  if (!log) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            Audit Log Details
            <StatusBadge status={log.action} />
          </DialogTitle>
          <DialogDescription>
            {formatDate(log.created_at, 'dd MMM yyyy HH:mm')}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* Entity Info */}
          <div className='space-y-2'>
            <h4 className='text-sm font-medium text-muted-foreground'>
              Entity
            </h4>
            <div className='flex items-center gap-2'>
              <Badge>{log.entity_type}</Badge>
              {log.entity_number && (
                <span className='font-mono text-sm'>{log.entity_number}</span>
              )}
            </div>
          </div>

          <Separator />

          {/* User Info */}
          <div className='space-y-2'>
            <h4 className='text-sm font-medium text-muted-foreground'>
              Performed By
            </h4>
            <div>
              <p className='text-sm font-medium'>{log.user_name}</p>
              <p className='text-sm text-muted-foreground'>{log.user_email}</p>
            </div>
          </div>

          <Separator />

          {/* Action Details */}
          <div className='space-y-2'>
            <h4 className='text-sm font-medium text-muted-foreground'>
              Details
            </h4>
            <p className='text-sm'>{log.details ?? 'No details available'}</p>
          </div>

          <Separator />

          {/* Metadata */}
          <div className='space-y-2'>
            <h4 className='text-sm font-medium text-muted-foreground'>
              Metadata
            </h4>
            <div className='grid grid-cols-1 gap-2 text-sm md:grid-cols-2'>
              <div>
                <p className='text-muted-foreground'>Entity ID</p>
                <p className='font-mono text-xs'>{log.entity_id}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Log ID</p>
                <p className='font-mono text-xs'>{log.id}</p>
              </div>
              {log.ip_address && (
                <div>
                  <p className='text-muted-foreground'>IP Address</p>
                  <p className='font-mono text-xs'>{log.ip_address}</p>
                </div>
              )}
              <div>
                <p className='text-muted-foreground'>Timestamp</p>
                <p className='text-xs'>
                  {formatDate(log.created_at, 'dd MMM yyyy HH:mm:ss')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
