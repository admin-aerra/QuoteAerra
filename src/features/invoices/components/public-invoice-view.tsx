import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface PublicInvoiceViewProps {
  token: string
}

export function PublicInvoiceView({ token }: PublicInvoiceViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['public-invoice', token],
    queryFn: async () => {
      // Look up the share token first (public RLS policy allows this)
      const { data: tokenData, error: tokenError } = await supabase
        .from('share_tokens')
        .select('entity_id')
        .eq('token', token)
        .single()

      if (tokenError) throw tokenError

      // Fetch the invoice by entity_id
      const { data: invoice, error: invError } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', tokenData.entity_id)
        .single()

      if (invError) throw invError
      return invoice
    },
  })

  useEffect(() => {
    if (data) {
      supabase
        .from('invoices')
        .update({ sent_at: new Date().toISOString() })
        .eq('id', data.id)
        .then()
    }
  }, [data])

  if (isLoading) return <Skeleton className='mx-auto h-96 w-full max-w-3xl' />
  if (error || !data)
    return (
      <Card className='mx-auto max-w-3xl'>
        <CardContent className='pt-6'>
          <p className='text-muted-foreground'>
            This invoice is not available or has expired.
          </p>
        </CardContent>
      </Card>
    )

  return (
    <Card className='mx-auto max-w-3xl'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle>Invoice {data.number}</CardTitle>
          <Badge variant={data.status === 'paid' ? 'default' : 'secondary'}>
            {data.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className='text-lg font-medium'>{data.client_name}</p>
        <p className='text-muted-foreground'>{data.client_email}</p>
        <div className='mt-4 flex flex-col gap-4 md:flex-row'>
          <div>
            <p className='text-sm text-muted-foreground'>Total</p>
            <p className='text-2xl font-bold'>
              ${Number(data.total).toFixed(2)}
            </p>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Amount Due</p>
            <p className='text-2xl font-bold'>
              ${(Number(data.total) - Number(data.amount_paid ?? 0)).toFixed(2)}
            </p>
          </div>
        </div>
        <p className='mt-2 text-sm text-muted-foreground'>
          Due date: {data.due_date}
        </p>
      </CardContent>
    </Card>
  )
}
