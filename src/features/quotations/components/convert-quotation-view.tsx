import { z } from 'zod'
import { format, parseISO, addDays } from 'date-fns'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { notFound, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import type { QuotationItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  useQuotation,
  useConvertToInvoice,
} from '@/features/quotations/hooks/use-quotations'

const convertSchema = z.object({
  issue_date: z.string().min(1, 'Issue date is required'),
  due_date: z.string().min(1, 'Due date is required'),
})

type ConvertFormValues = z.infer<typeof convertSchema>

interface ConvertQuotationViewProps {
  id: string
}

export function ConvertQuotationView({ id }: ConvertQuotationViewProps) {
  const navigate = useNavigate()
  const { data: quotation, isLoading } = useQuotation(id)
  const convertToInvoice = useConvertToInvoice()

  const form = useForm<ConvertFormValues>({
    resolver: zodResolver(convertSchema) as never,
    defaultValues: {
      issue_date: format(new Date(), 'yyyy-MM-dd'),
      due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    },
  })

  if (isLoading) {
    return (
      <>
        <Header fixed>
          <div className='flex items-center gap-4'>
            <Skeleton className='h-9 w-9' />
            <div className='space-y-2'>
              <Skeleton className='h-6 w-40' />
              <Skeleton className='h-4 w-60' />
            </div>
          </div>
        </Header>
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-48 w-full' />
          <Skeleton className='h-48 w-full' />
          <Skeleton className='h-48 w-full' />
        </Main>
      </>
    )
  }

  if (!quotation) throw notFound()

  const eligibleStatuses = ['accepted', 'sent', 'viewed']
  if (!eligibleStatuses.includes(quotation.status || '')) {
    navigate({ to: `/quotations/${quotation.id}` })
    return null
  }

  function onSubmit(_data: ConvertFormValues) {
    if (!quotation) return
    convertToInvoice.mutate(quotation.id, {
      onSuccess: (invoice) => {
        navigate({ to: `/invoices/${invoice.id}`, replace: true })
      },
    })
  }

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => navigate({ to: `/quotations/${quotation.id}` })}
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>
              Convert to Invoice
            </h2>
            <p className='text-sm text-muted-foreground'>
              Convert quotation {quotation.number} into an invoice.
            </p>
          </div>
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Check className='h-5 w-5 text-green-600' />
              Convert Quotation
            </CardTitle>
            <CardDescription>
              Review the quotation details below. This will create a new invoice
              with the same line items and client information.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-2 gap-6'>
              <div className='space-y-3'>
                <h4 className='text-sm font-semibold text-muted-foreground'>
                  Quotation Details
                </h4>
                <div className='space-y-2 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Number</span>
                    <span className='font-medium'>{quotation.number}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Client</span>
                    <span>
                      {quotation.client_name?.trim() === 'Untitled Client' ||
                      !quotation.client_name?.trim()
                        ? '—'
                        : quotation.client_name}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Status</span>
                    <StatusBadge status={quotation.status || 'draft'} />
                  </div>
                </div>
              </div>
              <div className='space-y-3'>
                <h4 className='text-sm font-semibold text-muted-foreground'>
                  Financial Summary
                </h4>
                <div className='space-y-2 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Subtotal</span>
                    <span>
                      {formatCurrency(
                        quotation.subtotal ?? 0,
                        quotation.currency ?? 'USD'
                      )}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Tax</span>
                    <span>
                      {formatCurrency(
                        quotation.tax_amount ?? 0,
                        quotation.currency ?? 'USD'
                      )}
                    </span>
                  </div>
                  <Separator />
                  <div className='flex justify-between font-semibold'>
                    <span>Total</span>
                    <span>
                      {formatCurrency(
                        quotation.total ?? 0,
                        quotation.currency ?? 'USD'
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Line Items</CardTitle>
            <CardDescription>
              These items will be copied to the new invoice.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className='text-right'>Qty</TableHead>
                  <TableHead className='text-right'>Unit Price</TableHead>
                  <TableHead className='text-right'>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(
                  (quotation.line_items as unknown as QuotationItem[]) || []
                ).map((item) => (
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
                        quotation.currency ?? 'USD'
                      )}
                    </TableCell>
                    <TableCell className='text-right font-medium'>
                      {formatCurrency(item.amount, quotation.currency ?? 'USD')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice Settings</CardTitle>
            <CardDescription>
              Set the issue and due dates for the new invoice.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='space-y-4'
              >
                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='issue_date'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Issue Date *</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={
                              field.value ? parseISO(field.value) : undefined
                            }
                            onSelect={(date) =>
                              field.onChange(
                                date ? format(date, 'yyyy-MM-dd') : ''
                              )
                            }
                            placeholder='Select issue date'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='due_date'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Due Date *</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={
                              field.value ? parseISO(field.value) : undefined
                            }
                            onSelect={(date) =>
                              field.onChange(
                                date ? format(date, 'yyyy-MM-dd') : ''
                              )
                            }
                            placeholder='Select due date'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className='flex justify-end gap-3'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() =>
                      navigate({ to: `/quotations/${quotation.id}` })
                    }
                  >
                    Cancel
                  </Button>
                  <Button type='submit' disabled={convertToInvoice.isPending}>
                    {convertToInvoice.isPending ? (
                      <>
                        <ArrowRight className='me-1 h-4 w-4 animate-spin' />{' '}
                        Converting...
                      </>
                    ) : (
                      <>
                        <Check className='me-1 h-4 w-4' /> Convert to Invoice
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
