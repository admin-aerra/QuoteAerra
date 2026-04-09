import { Trophy } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { TopClient } from '../lib/dashboard-data'

interface TopClientsProps {
  clients: TopClient[]
}

export function TopClients({ clients }: TopClientsProps) {
  if (clients.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Clients</CardTitle>
          <CardDescription>No client data available yet.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Clients</CardTitle>
        <CardDescription>
          Clients ranked by total revenue from paid invoices.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          {clients.map((client, i) => (
            <div key={client.id} className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium'>
                  {i === 0 ? (
                    <Trophy className='h-4 w-4 text-yellow-600' />
                  ) : (
                    i + 1
                  )}
                </div>
                <div>
                  <p className='text-sm leading-none font-medium'>
                    {client.name}
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    {client.invoiceCount} paid invoice(s)
                  </p>
                </div>
              </div>
              <span className='text-sm font-semibold'>
                {formatCurrency(client.totalRevenue)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
