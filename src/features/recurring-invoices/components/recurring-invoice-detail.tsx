import { useMemo } from 'react'
import {
  ArrowLeft,
  Pencil,
  Play,
  Pause,
  Trash2,
  MoreHorizontal,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatCurrency } from '@/lib/formatters'
import type { RecurringInvoice } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
}

interface RecurringInvoiceDetailProps {
  recurringInvoice: RecurringInvoice
  onBack: () => void
  onEdit: () => void
  onToggleStatus: () => void
}

export function RecurringInvoiceDetail({
  recurringInvoice,
  onBack,
  onEdit,
  onToggleStatus,
}: RecurringInvoiceDetailProps) {
  // Generate mock upcoming invoices
  const upcomingInvoices = useMemo(() => {
    const invoices: { date: string; number: string; status: string }[] = []
    const start = new Date(recurringInvoice.start_date)
    const now = new Date()
    const current = new Date(start)

    for (let i = 0; i < 12; i++) {
      if (current > now) {
        invoices.push({
          date: current.toISOString(),
          number: `INV-${current.getFullYear()}-${String(i + 1).padStart(4, '0')}`,
          status: i === 0 ? 'pending' : 'scheduled',
        })
      }

      switch (recurringInvoice.frequency) {
        case 'weekly':
          current.setDate(current.getDate() + 7)
          break
        case 'monthly':
          current.setMonth(current.getMonth() + 1)
          break
        case 'quarterly':
          current.setMonth(current.getMonth() + 3)
          break
        case 'yearly':
          current.setFullYear(current.getFullYear() + 1)
          break
      }

      if (
        recurringInvoice.end_date &&
        current > new Date(recurringInvoice.end_date)
      )
        break
    }

    return invoices.slice(0, 6)
  }, [recurringInvoice])

  return (
    <>
      {/* Header */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='icon'
            onClick={onBack}
            className='-ms-2'
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>
                {recurringInvoice.number}
              </h2>
              <StatusBadge status={recurringInvoice.status} />
            </div>
            <p className='text-sm text-muted-foreground'>
              {recurringInvoice.client_name} &middot;{' '}
              {FREQUENCY_LABELS[recurringInvoice.frequency]}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2 sm:ms-auto'>
          {recurringInvoice.status !== 'active' && (
            <Button
              variant='outline'
              onClick={onToggleStatus}
              className='flex-1 sm:flex-none'
            >
              <Play className='me-1 h-4 w-4' /> Activate
            </Button>
          )}
          {recurringInvoice.status === 'active' && (
            <Button
              variant='outline'
              onClick={onToggleStatus}
              className='flex-1 sm:flex-none'
            >
              <Pause className='me-1 h-4 w-4' /> Pause
            </Button>
          )}
          <Button
            variant='outline'
            onClick={onEdit}
            className='flex-1 sm:flex-none'
          >
            <Pencil className='me-1 h-4 w-4' /> Edit
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' size='icon'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem
                onClick={() => toast.info('Generate invoice now')}
              >
                Generate Invoice Now
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => toast.info('View generated invoices')}
              >
                View Generated Invoices
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant='destructive'
                onClick={() => toast.info('Delete recurring invoice')}
              >
                <Trash2 className='me-2 h-4 w-4' /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator className='my-6' />

      {/* Info Cards */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium tracking-wider text-muted-foreground uppercase'>
              Client
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='font-medium'>{recurringInvoice.client_name}</p>
            <p className='text-sm text-muted-foreground'>
              ID: {recurringInvoice.client_id}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium tracking-wider text-muted-foreground uppercase'>
              Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-1'>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Frequency</span>
              <span className='capitalize'>
                {FREQUENCY_LABELS[recurringInvoice.frequency]}
              </span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Start</span>
              <span>{formatDate(recurringInvoice.start_date)}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>End</span>
              <span>
                {recurringInvoice.end_date
                  ? formatDate(recurringInvoice.end_date)
                  : 'No end date'}
              </span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Next Due</span>
              <span className='font-medium'>
                {formatDate(recurringInvoice.next_due_date)}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium tracking-wider text-muted-foreground uppercase'>
              Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold'>
              {formatCurrency(
                recurringInvoice.total,
                recurringInvoice.currency ?? 'USD'
              )}
            </p>
            <p className='text-sm text-muted-foreground'>
              per invoice &middot; {recurringInvoice.currency}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Line Items */}
      <Card>
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
          <CardDescription>
            {recurringInvoice.line_items.length} item(s) per invoice
          </CardDescription>
        </CardHeader>
        <CardContent className='p-0 sm:p-6'>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='min-w-[200px]'>Description</TableHead>
                  <TableHead className='text-right'>Qty</TableHead>
                  <TableHead className='text-right'>Unit Price</TableHead>
                  <TableHead className='hidden text-right sm:table-cell'>
                    Tax
                  </TableHead>
                  <TableHead className='text-right'>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recurringInvoice.line_items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className='font-medium'>
                      {item.description}
                    </TableCell>
                    <TableCell className='text-right'>
                      {item.quantity}
                    </TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(
                        item.unit_price,
                        recurringInvoice.currency ?? 'USD'
                      )}
                    </TableCell>
                    <TableCell className='hidden text-right sm:table-cell'>
                      {item.tax_rate}%
                    </TableCell>
                    <TableCell className='text-right font-medium'>
                      {formatCurrency(
                        item.amount,
                        recurringInvoice.currency ?? 'USD'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Invoices */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Invoices</CardTitle>
          <CardDescription>
            Next {upcomingInvoices.length} scheduled invoices
          </CardDescription>
        </CardHeader>
        <CardContent className='p-0 sm:p-6'>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='min-w-[150px]'>Invoice #</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className='text-right'>Amount</TableHead>
                  <TableHead className='text-right'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcomingInvoices.map((inv, i) => (
                  <TableRow key={i}>
                    <TableCell className='font-medium'>{inv.number}</TableCell>
                    <TableCell>{formatDate(inv.date)}</TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(
                        recurringInvoice.total,
                        recurringInvoice.currency ?? 'USD'
                      )}
                    </TableCell>
                    <TableCell className='text-right'>
                      <Badge
                        variant={
                          inv.status === 'pending' ? 'default' : 'outline'
                        }
                        className='text-[10px]'
                      >
                        {inv.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {recurringInvoice.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>
              {recurringInvoice.notes}
            </p>
          </CardContent>
        </Card>
      )}
    </>
  )
}
