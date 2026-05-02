import { useMemo, useState } from 'react'
import { format, parseISO, addDays } from 'date-fns'
import { useForm, FormProvider, type DefaultValues, type SubmitHandler, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, ArrowLeft } from 'lucide-react'
import { CURRENCIES, COUNTRIES, getCurrencyForCountry } from '@/lib/currency'
import { useNextQuotationNumber } from '@/lib/document-number'
import { formatCurrency } from '@/lib/formatters'
import type { Json } from '@/lib/supabase/database.types'
import type { Quotation } from '@/lib/types'
import {
  quotationFormSchema,
  type QuotationFormValues,
} from '@/lib/validations'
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
import { useSettings } from '@/features/settings/hooks/use-settings'
import {
  useCreateQuotation,
  useUpdateQuotation,
  type QuotationInsertInput,
} from '../hooks/use-quotations'
import { calculateQuotation } from '../lib/calculations'
import { ClientCombobox, type ClientSuggestion } from './client-combobox'
import { DiscountInput } from './discount-input'
import { LineItemsTable } from './line-items-table'
import { TaxSelector } from './tax-selector'

interface QuotationFormProps {
  initialData?: Quotation
  mode: 'create' | 'edit'
}

const DEFAULT_VALIDITY_DAYS = 30

export function QuotationForm({ initialData, mode }: QuotationFormProps) {
  const navigate = useNavigate()
  const isEdit = mode === 'edit'

  const createMutation = useCreateQuotation()
  const updateMutation = useUpdateQuotation(initialData?.id ?? '')
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const { data: settings } = useSettings()
  const defaultCurrency = settings?.default_currency ?? 'USD'
  const defaultCountry = settings?.country_code ?? 'US'
  const { data: nextQuotationNumber } = useNextQuotationNumber()

  const defaultValues = useMemo<DefaultValues<QuotationFormValues>>(() => {
    if (initialData) {
      return {
        client_id: initialData.client_id,
        client_name: initialData.client_name,
        client_email: initialData.client_email ?? '',
        client_address: initialData.client_address ?? '',
        issue_date: initialData.issue_date
          ? format(new Date(initialData.issue_date), 'yyyy-MM-dd')
          : format(new Date(), 'yyyy-MM-dd'),
        valid_until: initialData.valid_until
          ? format(new Date(initialData.valid_until), 'yyyy-MM-dd')
          : format(addDays(new Date(), DEFAULT_VALIDITY_DAYS), 'yyyy-MM-dd'),
        discount_type: initialData.discount_type,
        discount_value: initialData.discount_value,
        tax_rate: initialData.tax_rate,
        notes: initialData.notes ?? '',
        terms_and_conditions: initialData.terms_and_conditions ?? '',
        line_items: initialData.line_items as QuotationFormValues['line_items'],
        sections: (initialData.sections ??
          []) as QuotationFormValues['sections'],
        status: initialData.status,
        currency: initialData.currency,
        country_code: initialData.country_code || defaultCountry,
      }
    }
    return {
      client_id: '',
      client_name: '',
      client_email: '',
      client_address: '',
      issue_date: format(new Date(), 'yyyy-MM-dd'),
      valid_until: format(
        addDays(new Date(), DEFAULT_VALIDITY_DAYS),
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
          is_optional: false,
          category: 'General',
          billing_type: 'one-time',
        },
      ],
      sections: [],
      status: 'draft',
      currency: defaultCurrency,
      country_code: defaultCountry,
    }
  }, [initialData, defaultCurrency, defaultCountry])

  const form = useForm<QuotationFormValues, any, QuotationFormValues>({
    resolver: zodResolver(quotationFormSchema) as Resolver<QuotationFormValues>,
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

  const handleSubmit: SubmitHandler<QuotationFormValues> = (data) => {
    const quotationData: QuotationInsertInput = {
      number:
        initialData?.number ||
        nextQuotationNumber ||
        `QT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
      client_id: data.client_id || null,
      client_name: data.client_name,
      client_email: data.client_email || null,
      client_address: data.client_address || null,
      issue_date: data.issue_date,
      valid_until: data.valid_until,
      subtotal: calculations.subtotal,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      tax_rate: data.tax_rate,
      tax_amount: calculations.taxAmount,
      total: calculations.total,
      currency: data.currency,
      country_code: data.country_code,
      status: data.status,
      line_items: data.line_items as Json,
      sections: data.sections as Json,
      notes: data.notes || null,
      terms_and_conditions: data.terms_and_conditions || null,
      version: (initialData?.version ?? 0) + 1,
    }

    const mutationOptions = {
      onSuccess: () => {
        form.reset(data)
        navigate({ to: '/quotations', replace: true })
      },
    }

    if (isEdit && initialData) {
      updateMutation.mutate(quotationData, mutationOptions)
    } else {
      createMutation.mutate(quotationData, mutationOptions)
    }
  }

  return (
    <>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          {/* Page Header */}
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-4'>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                onClick={() => navigate({ to: '/quotations' })}
                className='-ms-2'
              >
                <ArrowLeft className='h-4 w-4' />
              </Button>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  {isEdit ? 'Edit Quotation' : 'New Quotation'}
                </h2>
                <p className='hidden text-muted-foreground sm:block'>
                  {isEdit
                    ? `Editing ${initialData?.number}`
                    : 'Create a professional quotation for your client.'}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2 sm:ms-auto'>
              <Button
                type='button'
                variant='outline'
                onClick={() => navigate({ to: '/quotations' })}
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

          {/* Two-column layout: Main (2/3) + Summary Sidebar (1/3) */}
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
                        Select the client and set the validity period.
                      </CardDescription>
                    </div>
                    <div className='flex items-end gap-2'>
                      <FormField
                        control={form.control}
                        name='country_code'
                        render={({ field }) => (
                          <FormItem className='w-full sm:w-40'>
                            <FormLabel className='text-xs'>Country</FormLabel>
                            <Select
                              onValueChange={(val) => {
                                field.onChange(val)
                                const currency = getCurrencyForCountry(val)
                                form.setValue('currency', currency)
                              }}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder='Select' />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {COUNTRIES.map((country) => (
                                  <SelectItem
                                    key={country.value}
                                    value={country.value}
                                  >
                                    {country.label}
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
                      name='valid_until'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valid Until *</FormLabel>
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
                              placeholder='Select valid until date'
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
                            placeholder='Internal notes — not visible to client'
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
                            placeholder='Payment terms, delivery details, etc.'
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

                  {/* Item count */}
                  <div className='text-sm text-muted-foreground'>
                    {lineItems.length} line item
                    {lineItems.length !== 1 ? 's' : ''}
                  </div>

                  {/* Status selector for edit mode */}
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
                              <select
                                className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
                                {...field}
                              >
                                <option value='draft'>Draft</option>
                                <option value='sent'>Sent</option>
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
    </>
  )
}
