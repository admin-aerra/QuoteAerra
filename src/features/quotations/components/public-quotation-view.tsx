import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface PublicQuotationViewProps {
  token: string
}

export function PublicQuotationView({ token }: PublicQuotationViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['public-quotation', token],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quotations')
        .select('*')
        .eq('share_token', token)
        .single()

      if (error) throw error
      return data
    },
  })

  useEffect(() => {
    // Track view when loaded
    if (data) {
      supabase
        .from('quotations')
        .update({ viewed_at: new Date().toISOString() })
        .eq('share_token', token)
        .then()
    }
  }, [data, token])

  if (isLoading) return <Skeleton className="h-96 w-full max-w-3xl mx-auto" />
  if (error || !data)
    return (
      <Card className="max-w-3xl mx-auto">
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            This quotation is not available or has expired.
          </p>
        </CardContent>
      </Card>
    )

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Quotation {data.number}</CardTitle>
          <Badge variant={data.status === 'accepted' ? 'default' : 'secondary'}>
            {data.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-medium">{data.client_name}</p>
        <p className="text-muted-foreground">{data.client_email}</p>
        <div className="mt-4">
          <p className="text-2xl font-bold">${Number(data.total).toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">
            Valid until: {data.valid_until}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
