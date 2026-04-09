import type { QuotationStatus, InvoiceStatus, Client } from '@/lib/types'
import { Badge } from '@/components/ui/badge'

type StatusValue = QuotationStatus | InvoiceStatus | Client['status'] | string

// --- Status configurations ---
const statusConfig: Record<
  string,
  {
    label: string
    variant: 'default' | 'secondary' | 'destructive' | 'outline'
  }
> = {
  // Quotation statuses
  draft: { label: 'Draft', variant: 'outline' },
  sent: { label: 'Sent', variant: 'secondary' },
  viewed: { label: 'Viewed', variant: 'secondary' },
  accepted: { label: 'Accepted', variant: 'default' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  expired: { label: 'Expired', variant: 'destructive' },
  converted: { label: 'Converted', variant: 'outline' },

  // Invoice statuses
  paid: { label: 'Paid', variant: 'default' },
  partial: { label: 'Partial', variant: 'secondary' },
  overdue: { label: 'Overdue', variant: 'destructive' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
  refunded: { label: 'Refunded', variant: 'outline' },

  // Client statuses
  active: { label: 'Active', variant: 'default' },
  inactive: { label: 'Inactive', variant: 'outline' },
}

interface StatusBadgeProps {
  status: StatusValue
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    variant: 'outline' as const,
  }

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  )
}
