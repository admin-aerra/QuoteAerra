import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface PublicQuotationViewProps {
  token: string
}

export function PublicQuotationView({ token }: PublicQuotationViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['public-quotation', token],
    queryFn: async () => {
      // Look up the share token first (public RLS policy allows this)
      const { data: tokenData, error: tokenError } = await supabase
        .from('share_tokens')
        .select('entity_id')
        .eq('token', token)
        .single()

      if (tokenError) throw tokenError

      // Fetch the quotation by entity_id (also public via the token policy chain)
      const { data: quotation, error: qtError } = await supabase
        .from('quotations')
        .select('*')
        .eq('id', tokenData.entity_id)
        .single()

      if (qtError) throw qtError
      return quotation
    },
  })

  useEffect(() => {
    if (data) {
      supabase
        .from('quotations')
        .update({ viewed_at: new Date().toISOString() })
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
            This quotation is not available or has expired.
          </p>
        </CardContent>
      </Card>
    )

  return (
    <Card className='mx-auto max-w-3xl'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle>Quotation {data.number}</CardTitle>
          <Badge variant={data.status === 'accepted' ? 'default' : 'secondary'}>
            {data.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className='text-lg font-medium'>{data.client_name}</p>
        <p className='text-muted-foreground'>{data.client_email}</p>
        <div className='mt-4'>
          <p className='text-2xl font-bold'>${Number(data.total).toFixed(2)}</p>
          <p className='text-sm text-muted-foreground'>
            Valid until: {data.valid_until}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
