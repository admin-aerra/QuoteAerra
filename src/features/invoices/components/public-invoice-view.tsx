import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface PublicInvoiceViewProps {
  token: string
}

export function PublicInvoiceView({ token }: PublicInvoiceViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['public-invoice', token],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('share_token', token)
        .single()

      if (error) throw error
      return data
    },
  })

  if (isLoading) return <Skeleton className="h-96 w-full max-w-3xl mx-auto" />
  if (error || !data)
    return (
      <Card className="max-w-3xl mx-auto">
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            This invoice is not available or has expired.
          </p>
        </CardContent>
      </Card>
    )

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Invoice {data.number}</CardTitle>
          <Badge variant={data.status === 'paid' ? 'default' : 'secondary'}>
            {data.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-medium">{data.client_name}</p>
        <p className="text-muted-foreground">{data.client_email}</p>
        <div className="mt-4 flex gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-2xl font-bold">${Number(data.total).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Amount Due</p>
            <p className="text-2xl font-bold">
              ${(Number(data.total) - Number(data.amount_paid ?? 0)).toFixed(2)}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Due date: {data.due_date}
        </p>
      </CardContent>
    </Card>
  )
}
