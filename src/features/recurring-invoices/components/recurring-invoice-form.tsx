/* eslint-disable react-hooks/incompatible-library */
import { useMemo, useState } from 'react'
import { z } from 'zod'
import {
  format,
  parseISO,
  addMonths,
  addWeeks,
  addQuarters,
  addYears,
} from 'date-fns'
import { useForm, FormProvider, type DefaultValues } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, ArrowLeft } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import type { Json } from '@/lib/supabase/database.types'
import type { RecurringInvoice } from '@/lib/types'
import { UnsavedChanges } from '@/hooks/use-unsaved-changes'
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
import { Textarea } from '@/components/ui/textarea'
import {
  ClientCombobox,
  type ClientSuggestion,
} from '@/features/quotations/components/client-combobox'
import { LineItemsTable } from '@/features/quotations/components/line-items-table'
import { TaxSelector } from '@/features/quotations/components/tax-selector'
import { calculateQuotation } from '@/features/quotations/lib/calculations'
import { useSettings } from '@/features/settings/hooks/use-settings'
import {
  useCreateRecurringInvoice,
  useUpdateRecurringInvoice,
} from '../hooks/use-recurring-invoices'

const FREQUENCIES = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
] as const

export interface RecurringInvoiceFormValues {
  client_id: string
  client_name: string
  client_email: string
  client_address: string
  start_date: string
  end_date: string
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  tax_rate: number
  notes: string
  line_items: Array<{
    id: string
    description: string
    quantity: number
    unit_price: number
    tax_rate: number
    amount: number
  }>
  status: 'active' | 'paused' | 'completed'
  currency: string
}

interface RecurringInvoiceFormProps {
  initialData?: RecurringInvoice
  mode: 'create' | 'edit'
}

function getNextDueDate(startDate: string, frequency: string): string {
  const date = new Date(startDate)
  switch (frequency) {
    case 'weekly':
      return format(addWeeks(date, 1), 'yyyy-MM-dd')
    case 'monthly':
      return format(addMonths(date, 1), 'yyyy-MM-dd')
    case 'quarterly':
      return format(addQuarters(date, 1), 'yyyy-MM-dd')
    case 'yearly':
      return format(addYears(date, 1), 'yyyy-MM-dd')
    default:
      return format(addMonths(date, 1), 'yyyy-MM-dd')
  }
}

export function RecurringInvoiceForm({
  initialData,
  mode,
}: RecurringInvoiceFormProps) {
  const navigate = useNavigate()
  const isEdit = mode === 'edit'

  const createMutation = useCreateRecurringInvoice()
  const updateMutation = useUpdateRecurringInvoice(initialData?.id ?? '')
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const { data: settings } = useSettings()
  const defaultCurrency = settings?.default_currency ?? 'USD'

  const [selectedClient, setSelectedClient] = useState<ClientSuggestion | null>(
    initialData
      ? {
          id: initialData.client_id,
          name: initialData.client_name,
          company: '',
          email: '',
          phone: '',
          address: '',
        }
      : null
  )

  const defaultValues = useMemo<
    DefaultValues<RecurringInvoiceFormValues>
  >(() => {
    if (initialData) {
      return {
        client_id: initialData.client_id,
        client_name: initialData.client_name,
        client_email: '',
        client_address: '',
        start_date: initialData.start_date
          ? format(new Date(initialData.start_date), 'yyyy-MM-dd')
          : format(new Date(), 'yyyy-MM-dd'),
        end_date: initialData.end_date
          ? format(new Date(initialData.end_date), 'yyyy-MM-dd')
          : '',
        frequency: initialData.frequency,
        tax_rate: initialData.tax_rate,
        notes: initialData.notes ?? '',
        line_items: initialData.line_items,
        status: initialData.status,
        currency: initialData.currency,
      }
    }
    return {
      client_id: '',
      client_name: '',
      client_email: '',
      client_address: '',
      start_date: format(new Date(), 'yyyy-MM-dd'),
      end_date: '',
      frequency: 'monthly',
      tax_rate: 0,
      notes: '',
      line_items: [
        {
          id: crypto.randomUUID(),
          description: '',
          quantity: 1,
          unit_price: 0,
          tax_rate: 0,
          amount: 0,
        },
      ],
      status: 'active',
      currency: defaultCurrency,
    }
  }, [initialData, defaultCurrency])

  const form = useForm<RecurringInvoiceFormValues>({
    resolver: zodResolver(z.any()) as never,
    defaultValues,
    mode: 'onChange',
  })

  const watchedLineItems = form.watch('line_items')
  const lineItems = useMemo(() => watchedLineItems ?? [], [watchedLineItems])
  const taxRate = form.watch('tax_rate') ?? 0
  const startDate = form.watch('start_date')
  const frequency = form.watch('frequency')
  const currency = form.watch('currency')

  const calculations = useMemo(() => {
    return calculateQuotation({
      lineItems: (lineItems ?? []).map((item) => ({
        quantity: Number(item.quantity) || 0,
        unitPrice: Number(item.unit_price) || 0,
        taxRate: Number(item.tax_rate) || 0,
      })),
      discountType: null,
      discountValue: 0,
      taxRate: Number(taxRate) || 0,
    })
  }, [lineItems, taxRate])

  const nextDueDate = useMemo(() => {
    if (!startDate) return '—'
    return getNextDueDate(startDate, frequency)
  }, [startDate, frequency])

  const handleSelectClient = (client: ClientSuggestion) => {
    setSelectedClient(client)
    form.setValue('client_id', client.id)
    form.setValue('client_name', client.name)
    form.setValue('client_email', client.email)
    form.setValue('client_address', client.address)
  }

  function handleSubmit(data: RecurringInvoiceFormValues) {
    const recurringData = {
      client_id: data.client_id,
      client_name: data.client_name,
      frequency: data.frequency,
      start_date: data.start_date,
      end_date: data.end_date || null,
      next_due_date: nextDueDate,
      status: data.status,
      template_data: {
        line_items: data.line_items,
        tax_rate: data.tax_rate,
        currency: data.currency,
        notes: data.notes,
        subtotal: calculations.subtotal,
        tax_amount: calculations.taxAmount,
        total: calculations.total,
      } as Json,
    }

    if (isEdit && initialData) {
      updateMutation.mutate(recurringData, {
        onSuccess: () => {
          form.reset(data)
          navigate({ to: '/recurring-invoices', replace: true })
        },
      })
    } else {
      createMutation.mutate(recurringData, {
        onSuccess: () => {
          form.reset(data)
          navigate({ to: '/recurring-invoices', replace: true })
        },
      })
    }
  }

  return (
    <div>
      <UnsavedChanges isDirty={form.formState.isDirty} />
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          {/* Page Header */}
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-4'>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                onClick={() => navigate({ to: '/recurring-invoices' })}
                className='-ms-2'
              >
                <ArrowLeft className='h-4 w-4' />
              </Button>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  {isEdit ? 'Edit Recurring Invoice' : 'New Recurring Invoice'}
                </h2>
                <p className='hidden text-muted-foreground sm:block'>
                  {isEdit
                    ? `Editing ${initialData?.number}`
                    : 'Set up an automated recurring invoice schedule.'}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2 sm:ms-auto'>
              <Button
                type='button'
                variant='outline'
                onClick={() => navigate({ to: '/recurring-invoices' })}
                className='flex-1 sm:flex-none'
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={isSubmitting}
                className='flex-1 sm:flex-none'
              >
                {isSubmitting && <Loader2 className='me-1 animate-spin' />}
                {isEdit ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>

          <Separator className='my-6' />

          {/* Two-column layout */}
          <div className='grid grid-cols-1 gap-6 pb-24 lg:grid-cols-3 lg:pb-0'>
            {/* Main Column */}
            <div className='space-y-6 lg:col-span-2'>
              {/* Client & Schedule */}
              <Card>
                <CardHeader>
                  <CardTitle>Client & Schedule</CardTitle>
                  <CardDescription className='hidden sm:block'>
                    Select the client and configure the recurring schedule.
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <ClientCombobox
                    selectedClient={selectedClient}
                    onSelect={handleSelectClient}
                  />
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                    <FormField
                      control={form.control}
                      name='start_date'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date *</FormLabel>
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
                              placeholder='Select start date'
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='end_date'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date</FormLabel>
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
                              placeholder='Select end date (optional)'
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='frequency'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Frequency *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder='Select' />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {FREQUENCIES.map((f) => (
                                <SelectItem key={f.value} value={f.value}>
                                  {f.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name='currency'
                    render={({ field }) => (
                      <FormItem className='w-full sm:max-w-xs'>
                        <FormLabel>Currency</FormLabel>
                        <FormControl>
                          <Input placeholder='USD' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Line Items */}
              <Card>
                <CardContent className='p-0 sm:p-6'>
                  <div className='p-4 sm:p-0'>
                    <LineItemsTable />
                  </div>
                </CardContent>
              </Card>

              {/* Tax */}
              <Card>
                <CardHeader>
                  <CardTitle>Tax</CardTitle>
                  <CardDescription className='hidden sm:block'>
                    Configure the default tax rate.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TaxSelector
                    value={form.watch('tax_rate')}
                    onChange={(val) => form.setValue('tax_rate', val)}
                  />
                </CardContent>
              </Card>

              {/* Notes */}
              <Card>
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                  <CardDescription className='hidden sm:block'>
                    Internal notes about this recurring schedule.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name='notes'
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder='Notes about this recurring invoice...'
                            className='resize-none'
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Summary Sidebar - Desktop */}
            <div className='hidden space-y-6 lg:block'>
              <Card className='sticky top-4'>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                  <CardDescription>Live calculation preview.</CardDescription>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-muted-foreground'>Subtotal</span>
                    <span className='tabular-nums'>
                      {formatCurrency(calculations.subtotal, currency)}
                    </span>
                  </div>
                  <div className='flex justify-between text-sm'>
                    <span>Tax ({taxRate}%)</span>
                    <span className='tabular-nums'>
                      {formatCurrency(calculations.taxAmount, currency)}
                    </span>
                  </div>
                  <Separator />
                  <div className='flex justify-between text-lg font-semibold'>
                    <span>Per Invoice</span>
                    <span className='tabular-nums'>
                      {formatCurrency(calculations.total, currency)}
                    </span>
                  </div>

                  <Separator />
                  <div className='text-sm text-muted-foreground'>
                    {lineItems.length} line item
                    {lineItems.length !== 1 ? 's' : ''}
                  </div>
                  <div className='text-sm'>
                    <span className='text-muted-foreground'>Next Due: </span>
                    <span className='font-medium'>{nextDueDate}</span>
                  </div>
                  <div className='text-sm'>
                    <span className='text-muted-foreground'>Frequency: </span>
                    <span className='font-medium capitalize'>{frequency}</span>
                  </div>

                  {isEdit && (
                    <>
                      <Separator />
                      <FormField
                        control={form.control}
                        name='status'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <FormControl>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value='active'>Active</SelectItem>
                                  <SelectItem value='paused'>Paused</SelectItem>
                                  <SelectItem value='completed'>
                                    Completed
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Mobile Sticky Summary Bar */}
          <div className='fixed right-0 bottom-0 left-0 z-50 border-t bg-background p-4 shadow-lg lg:hidden'>
            <div className='mx-auto flex max-w-lg items-center justify-between gap-4'>
              <div className='flex flex-col'>
                <span className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                  Per Invoice
                </span>
                <span className='text-xl font-bold'>
                  {formatCurrency(calculations.total, currency)}
                </span>
              </div>
              <Button
                type='submit'
                size='lg'
                className='flex-1 shadow-sm'
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className='me-2 animate-spin' />}
                {isEdit ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  )
}
