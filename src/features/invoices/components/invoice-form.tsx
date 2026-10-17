/* eslint-disable react-hooks/incompatible-library */
import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useForm, FormProvider, type DefaultValues } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { CURRENCIES } from '@/lib/currency'
import {
  generateDocumentNumber,
  useNextInvoiceNumber,
} from '@/lib/document-number'
import { formatCurrency } from '@/lib/formatters'
import type { Invoice } from '@/lib/types'
import { invoiceFormSchema, type InvoiceFormValues } from '@/lib/validations'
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
import { DiscountInput } from '@/features/quotations/components/discount-input'
import { LineItemsTable } from '@/features/quotations/components/line-items-table'
import { TaxSelector } from '@/features/quotations/components/tax-selector'
import { calculateQuotation } from '@/features/quotations/lib/calculations'
import { useSettings } from '@/features/settings/hooks/use-settings'

const PAYMENT_TERMS = [
  { label: 'Due on Receipt', days: 0 },
  { label: 'Net 7', days: 7 },
  { label: 'Net 15', days: 15 },
  { label: 'Net 30', days: 30 },
  { label: 'Net 60', days: 60 },
  { label: 'Net 90', days: 90 },
]

interface InvoiceFormProps {
  initialData?: Invoice
  mode: 'create' | 'edit'
  onSubmit: (data: InvoiceSubmitPayload) => void | Promise<void>
  isSubmitting: boolean
}

/**
 * Full computed payload sent to create/update views.
 * Includes number, client, totals and line items — everything the
 * invoices list table (client/amount columns) and preview read.
 */
export interface InvoiceSubmitPayload {
  number: string
  client_id: string
  client_name: string
  client_email: string
  client_address: string
  issue_date: string
  due_date: string
  subtotal: number
  discount_type: 'percentage' | 'fixed' | null
  discount_value: number
  tax_rate: number
  tax_amount: number
  total: number
  amount_due: number
  currency: string
  status: InvoiceFormValues['status']
  line_items: InvoiceFormValues['line_items']
  notes?: string
  terms_and_conditions?: string
}

export function InvoiceForm({
  initialData,
  mode,
  onSubmit,
  isSubmitting,
}: InvoiceFormProps) {
  const navigate = useNavigate()
  const isEdit = mode === 'edit'

  const { data: settings } = useSettings()
  const defaultCurrency = settings?.default_currency ?? 'USD'
  const { data: nextInvoiceNumber } = useNextInvoiceNumber()

  const defaultValues = useMemo<DefaultValues<InvoiceFormValues>>(() => {
    if (initialData) {
      return {
        client_id: initialData.client_id,
        client_name: initialData.client_name,
        client_email: initialData.client_email ?? '',
        client_address: initialData.client_address ?? '',
        issue_date: initialData.issue_date
          ? format(new Date(initialData.issue_date), 'yyyy-MM-dd')
          : format(new Date(), 'yyyy-MM-dd'),
        due_date: initialData.due_date
          ? format(new Date(initialData.due_date), 'yyyy-MM-dd')
          : format(
              new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              'yyyy-MM-dd'
            ),
        discount_type: initialData.discount_type,
        discount_value: initialData.discount_value,
        tax_rate: initialData.tax_rate,
        notes: initialData.notes ?? '',
        terms_and_conditions: initialData.terms_and_conditions ?? '',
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
      issue_date: format(new Date(), 'yyyy-MM-dd'),
      due_date: format(
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        'yyyy-MM-dd'
      ),
      discount_type: null,
      discount_value: 0,
      tax_rate: 0,
      notes: '',
      terms_and_conditions: '',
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
      status: 'draft',
      currency: defaultCurrency,
    }
  }, [initialData, defaultCurrency])

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema) as never,
    defaultValues,
    mode: 'onChange',
  })

  const watchedLineItems = form.watch('line_items')
  const lineItems = useMemo(() => watchedLineItems ?? [], [watchedLineItems])
  const discountType = form.watch('discount_type')
  const discountValue = form.watch('discount_value') ?? 0
  const taxRate = form.watch('tax_rate') ?? 0
  const currency = form.watch('currency')

  const calculations = useMemo(() => {
    return calculateQuotation({
      lineItems: lineItems.map((item) => ({
        quantity: Number(item.quantity) || 0,
        unitPrice: Number(item.unit_price) || 0,
        taxRate: Number(item.tax_rate) || 0,
      })),
      discountType: discountType ?? null,
      discountValue: Number(discountValue) || 0,
      taxRate: Number(taxRate) || 0,
    })
  }, [lineItems, discountType, discountValue, taxRate])

  const [selectedClient, setSelectedClient] = useState<ClientSuggestion | null>(
    initialData
      ? {
          id: initialData.client_id,
          name: initialData.client_name,
          company: '',
          email: initialData.client_email ?? '',
          phone: '',
          address: initialData.client_address ?? '',
        }
      : null
  )

  const handleSelectClient = (client: ClientSuggestion) => {
    setSelectedClient(client)
    form.setValue('client_id', client.id)
    form.setValue('client_name', client.name)
    form.setValue('client_email', client.email)
    form.setValue('client_address', client.address)
  }

  const handlePaymentTermsChange = (days: number) => {
    const issueDate = form.getValues('issue_date')
    if (issueDate) {
      const dueDate = new Date(issueDate)
      dueDate.setDate(dueDate.getDate() + days)
      form.setValue('due_date', format(dueDate, 'yyyy-MM-dd'))
    }
  }

  async function handleSubmit(data: InvoiceFormValues) {
    const invoice: Invoice = {
      id: initialData?.id || crypto.randomUUID(),
      number:
        initialData?.number ||
        nextInvoiceNumber ||
        generateDocumentNumber('INV', 1, new Date().getFullYear()),
      client_id: data.client_id,
      client_name: data.client_name,
      client_email: data.client_email || '',
      client_address: data.client_address || '',
      issue_date: data.issue_date,
      due_date: data.due_date,
      subtotal: calculations.subtotal,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      tax_rate: data.tax_rate,
      tax_amount: calculations.taxAmount,
      total: calculations.total,
      amount_paid: initialData?.amount_paid ?? 0,
      amount_due: calculations.total - (initialData?.amount_paid ?? 0),
      currency: data.currency,
      status: data.status,
      line_items: data.line_items,
      notes: data.notes,
      terms_and_conditions: data.terms_and_conditions,
      created_at: initialData?.created_at ?? new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const invoiceData: InvoiceSubmitPayload = {
      number: invoice.number,
      client_id: invoice.client_id,
      client_name: invoice.client_name,
      client_email: invoice.client_email,
      client_address: invoice.client_address ?? '',
      issue_date: invoice.issue_date,
      due_date: invoice.due_date,
      subtotal: invoice.subtotal,
      discount_type: invoice.discount_type,
      discount_value: invoice.discount_value,
      tax_rate: invoice.tax_rate,
      tax_amount: invoice.tax_amount,
      total: invoice.total,
      amount_due: invoice.amount_due,
      currency: invoice.currency,
      status: invoice.status,
      line_items: data.line_items,
      notes: data.notes,
      terms_and_conditions: data.terms_and_conditions,
    }
    // Await the mutation before celebrating: a failed save must keep the
    // user on the form with data intact instead of a false success + leave.
    // The mutation's own error toast already reports the failure.
    try {
      await onSubmit(invoiceData)
    } catch {
      return
    }
    form.reset(data)

    toast.success(
      isEdit
        ? `Invoice "${invoice.number}" updated successfully`
        : `Invoice "${invoice.number}" created successfully`
    )

    navigate({ to: '/invoices', replace: true })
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
                onClick={() => navigate({ to: '/invoices' })}
                className='-ms-2'
              >
                <ArrowLeft className='h-4 w-4' />
              </Button>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  {isEdit ? 'Edit Invoice' : 'New Invoice'}
                </h2>
                <p className='hidden text-muted-foreground sm:block'>
                  {isEdit
                    ? `Editing ${initialData?.number}`
                    : 'Create a professional invoice for your client.'}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2 sm:ms-auto'>
              <Button
                type='button'
                variant='outline'
                onClick={() => navigate({ to: '/invoices' })}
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
              {/* Client & Dates */}
              <Card>
                <CardHeader>
                  <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                    <div>
                      <CardTitle>Client & Dates</CardTitle>
                      <CardDescription>
                        Select the client and set invoice dates.
                      </CardDescription>
                    </div>
                    <FormField
                      control={form.control}
                      name='currency'
                      render={({ field }) => (
                        <FormItem className='w-full sm:w-32'>
                          <FormLabel className='text-xs'>Currency</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder='Select' />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CURRENCIES.map((currency) => (
                                <SelectItem
                                  key={currency.value}
                                  value={currency.value}
                                >
                                  {currency.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <ClientCombobox
                    selectedClient={selectedClient}
                    onSelect={handleSelectClient}
                  />
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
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

                  {/* Payment Terms Quick Select */}
                  <div>
                    <label className='text-sm font-medium text-muted-foreground'>
                      Payment Terms
                    </label>
                    <div className='mt-1 flex flex-wrap gap-2'>
                      {PAYMENT_TERMS.map((term) => (
                        <Button
                          key={term.label}
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => handlePaymentTermsChange(term.days)}
                          className='flex-1 sm:flex-none'
                        >
                          {term.label}
                        </Button>
                      ))}
                    </div>
                  </div>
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

              {/* Discount & Tax */}
              <Card>
                <CardHeader>
                  <CardTitle>Discount & Tax</CardTitle>
                  <CardDescription className='hidden sm:block'>
                    Configure discount and tax settings.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    <TaxSelector
                      value={form.watch('tax_rate')}
                      onChange={(val) => form.setValue('tax_rate', val)}
                    />
                    <DiscountInput
                      type={form.watch('discount_type')}
                      value={form.watch('discount_value')}
                      onTypeChange={(val) =>
                        form.setValue('discount_type', val)
                      }
                      onValueChange={(val) =>
                        form.setValue('discount_value', val)
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Notes & Terms */}
              <Card>
                <CardHeader>
                  <CardTitle>Notes & Terms</CardTitle>
                  <CardDescription className='hidden sm:block'>
                    Add internal notes and terms & conditions.
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <FormField
                    control={form.control}
                    name='notes'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Internal)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder='Internal notes'
                            className='resize-none'
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='terms_and_conditions'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Terms & Conditions</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder='Payment terms, late fees, etc.'
                            className='resize-none'
                            rows={4}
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
                  {calculations.discountAmount > 0 && (
                    <div className='flex justify-between text-sm text-destructive'>
                      <span>Discount</span>
                      <span className='tabular-nums'>
                        -{formatCurrency(calculations.discountAmount, currency)}
                      </span>
                    </div>
                  )}
                  <div className='flex justify-between text-sm'>
                    <span>Tax ({taxRate}%)</span>
                    <span className='tabular-nums'>
                      {formatCurrency(calculations.taxAmount, currency)}
                    </span>
                  </div>
                  <Separator />
                  <div className='flex justify-between text-lg font-semibold'>
                    <span>Total</span>
                    <span className='tabular-nums'>
                      {formatCurrency(calculations.total, currency)}
                    </span>
                  </div>

                  <Separator />
                  <div className='text-sm text-muted-foreground'>
                    {lineItems.length} line item
                    {lineItems.length !== 1 ? 's' : ''}
                  </div>

                  {isEdit && initialData && (
                    <>
                      <Separator />
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>
                          Amount Paid
                        </span>
                        <span className='text-green-600 tabular-nums'>
                          {formatCurrency(initialData.amount_paid, currency)}
                        </span>
                      </div>
                      <div className='flex justify-between font-semibold'>
                        <span>Amount Due</span>
                        <span className='text-destructive tabular-nums'>
                          {formatCurrency(
                            calculations.total - initialData.amount_paid,
                            currency
                          )}
                        </span>
                      </div>
                      <Separator />
                      <FormField
                        control={form.control}
                        name='status'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <FormControl>
                              <select
                                className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
                                {...field}
                              >
                                <option value='draft'>Draft</option>
                                <option value='sent'>Sent</option>
                                <option value='paid'>Paid</option>
                                <option value='partial'>Partial</option>
                                <option value='cancelled'>Cancelled</option>
                              </select>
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
                  Total Amount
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
