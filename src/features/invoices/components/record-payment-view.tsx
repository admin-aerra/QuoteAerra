import { useEffect } from 'react'
import { format, parseISO } from 'date-fns'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { notFound, useNavigate } from '@tanstack/react-router'
import { Loader2, ArrowLeft } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import { downloadPaymentReceiptPDF } from '@/lib/pdf/payment-receipt'
import type { Invoice, Payment, InvoiceStatus } from '@/lib/types'
import { paymentSchema, type PaymentFormValues } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import {
  useInvoice,
  useRecordPayment,
} from '@/features/invoices/hooks/use-invoices'
import {
  determineInvoiceStatus,
  calculateAmountDue,
} from '@/features/invoices/lib/status-utils'

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'stripe', label: 'Stripe' },
  { value: 'cash', label: 'Cash' },
  { value: 'check', label: 'Check' },
]

interface RecordPaymentViewProps {
  id: string
}

export function RecordPaymentView({ id }: RecordPaymentViewProps) {
  const navigate = useNavigate()
  const { data: invoice, isLoading } = useInvoice(id)
  const recordPayment = useRecordPayment()

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema) as never,
    defaultValues: {
      amount: 0,
      payment_date: format(new Date(), 'yyyy-MM-dd'),
      method: 'bank_transfer',
      notes: '',
    },
  })

  // Update form when invoice data loads
  useEffect(() => {
    if (invoice) {
      form.reset({
        amount: (invoice as unknown as Invoice).amount_due ?? 0,
        payment_date: format(new Date(), 'yyyy-MM-dd'),
        method: 'bank_transfer',
        notes: '',
      })
    }
  }, [invoice, form])

  if (isLoading) {
    return (
      <>
        <Header fixed />
        <Main className='flex flex-1 flex-col gap-6'>
          <Skeleton className='h-96 w-full' />
        </Main>
      </>
    )
  }

  if (!invoice) throw notFound()

  function onSubmit(data: PaymentFormValues) {
    if (!invoice) return
    recordPayment.mutate(
      {
        invoice_id: id,
        amount: data.amount,
        payment_date: data.payment_date,
        method: data.method,
        notes: data.notes,
      },
      {
        onSuccess: () => {
          const newAmountPaid = (invoice.amount_paid ?? 0) + data.amount
          const newAmountDue = calculateAmountDue(
            invoice.total ?? 0,
            newAmountPaid
          )
          const newStatus = determineInvoiceStatus(
            invoice.total ?? 0,
            newAmountPaid,
            invoice.status as InvoiceStatus,
            invoice.due_date || ''
          )

          const updatedInvoice: Invoice = {
            ...(invoice as unknown as Invoice),
            amount_paid: newAmountPaid,
            amount_due: newAmountDue,
            status: newStatus,
          }
          const mockPayment: Payment = {
            id: crypto.randomUUID(),
            invoice_id: id,
            amount: data.amount,
            payment_date: data.payment_date,
            method: data.method,
            notes: data.notes,
            created_at: new Date().toISOString(),
          }
          downloadPaymentReceiptPDF(updatedInvoice, mockPayment)
          navigate({ to: `/invoices/${id}` })
        },
      }
    )
  }

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => navigate({ to: `/invoices/${id}` })}
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>
              Record Payment
            </h2>
            <p className='text-sm text-muted-foreground'>
              {invoice.number} — {invoice.client_name}
            </p>
          </div>
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          <div className='lg:col-span-2'>
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
                <CardDescription>
                  Record a payment for this invoice.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    id='payment-form'
                    onSubmit={form.handleSubmit(onSubmit)}
                    className='space-y-4'
                  >
                    <FormField
                      control={form.control}
                      name='amount'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount *</FormLabel>
                          <FormControl>
                            <Input
                              type='number'
                              step='0.01'
                              min={0.01}
                              max={
                                (invoice as unknown as Invoice).amount_due ?? 0
                              }
                              {...field}
                            />
                          </FormControl>
                          <p className='text-sm text-muted-foreground'>
                            Amount due:{' '}
                            <span className='font-medium text-destructive'>
                              {formatCurrency(
                                (invoice as unknown as Invoice).amount_due ?? 0,
                                invoice.currency ?? 'USD'
                              )}
                            </span>
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='payment_date'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Date *</FormLabel>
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
                              placeholder='Select payment date'
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='method'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Method *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder='Select method' />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PAYMENT_METHODS.map((m) => (
                                <SelectItem key={m.value} value={m.value}>
                                  {m.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='notes'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder='Payment reference, transaction ID, etc.'
                              className='resize-none'
                              rows={3}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </CardContent>
              <CardFooter className='gap-2'>
                <Button
                  variant='outline'
                  onClick={() => navigate({ to: `/invoices/${id}` })}
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  form='payment-form'
                  disabled={recordPayment.isPending}
                >
                  {recordPayment.isPending && (
                    <Loader2 className='me-1 animate-spin' />
                  )}
                  Record Payment
                </Button>
              </CardFooter>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div>
            <Card className='sticky top-4'>
              <CardHeader>
                <CardTitle>Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='flex justify-between text-sm'>
                  <span className='text-muted-foreground'>Total</span>
                  <span className='font-medium tabular-nums'>
                    {formatCurrency(
                      invoice.total ?? 0,
                      invoice.currency ?? 'USD'
                    )}
                  </span>
                </div>
                <div className='flex justify-between text-sm'>
                  <span className='text-muted-foreground'>Paid</span>
                  <span className='text-green-600 tabular-nums'>
                    {formatCurrency(
                      invoice.amount_paid ?? 0,
                      invoice.currency ?? 'USD'
                    )}
                  </span>
                </div>
                <Separator />
                <div className='flex justify-between font-semibold'>
                  <span>Due</span>
                  <span className='text-destructive tabular-nums'>
                    {formatCurrency(
                      (invoice as unknown as Invoice).amount_due ?? 0,
                      invoice.currency ?? 'USD'
                    )}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>
    </>
  )
}
