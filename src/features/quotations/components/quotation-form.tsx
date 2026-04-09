/* eslint-disable react-hooks/incompatible-library */
import { useMemo } from 'react'
import { format } from 'date-fns'
import { useForm, FormProvider, type DefaultValues } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { generateDocumentNumber } from '@/lib/document-number'
import { formatCurrency } from '@/lib/formatters'
import type { Quotation, Client as ClientType } from '@/lib/types'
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
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { calculateQuotation } from '../lib/calculations'
import { ClientSelector } from './client-selector'
import { DiscountInput } from './discount-input'
import { LineItemsTable } from './line-items-table'
import { TaxSelector } from './tax-selector'

// Mock clients — will be replaced with Supabase query
const mockClients: ClientType[] = [
  {
    id: '1',
    name: 'John Doe',
    company: 'Acme Corp',
    email: 'john@acme.com',
    phone: '+1 234 567 890',
    address: '123 Main St',
    tax_number: '1234567890',
    notes: '',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Jane Smith',
    company: 'Global Inc',
    email: 'jane@global.com',
    phone: '+1 987 654 321',
    address: '456 Oak Ave',
    tax_number: '0987654321',
    notes: '',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

interface QuotationFormProps {
  initialData?: Quotation
  mode: 'create' | 'edit'
  onSubmit: (data: QuotationFormValues) => void
  isSubmitting: boolean
}

export function QuotationForm({
  initialData,
  mode,
  onSubmit,
  isSubmitting,
}: QuotationFormProps) {
  const navigate = useNavigate()
  const isEdit = mode === 'edit'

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
      valid_until: format(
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
      currency: 'USD',
    }
  }, [initialData])

  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationFormSchema) as never,
    defaultValues,
    mode: 'onChange',
  })

  const lineItems = form.watch('line_items')
  const discountType = form.watch('discount_type')
  const discountValue = form.watch('discount_value')
  const taxRate = form.watch('tax_rate')

  const calculations = useMemo(() => {
    return calculateQuotation({
      lineItems: lineItems.map((item) => ({
        quantity: item.quantity,
        unitPrice: item.unit_price,
        taxRate: item.tax_rate,
      })),
      discountType: discountType ?? null,
      discountValue,
      taxRate,
    })
  }, [lineItems, discountType, discountValue, taxRate])

  const handleSelectClient = (client: ClientType) => {
    form.setValue('client_id', client.id)
    form.setValue('client_name', client.name)
    form.setValue('client_email', client.email ?? '')
    form.setValue('client_address', client.address ?? '')
  }

  function handleSubmit(data: QuotationFormValues) {
    const quotation: Quotation = {
      id: initialData?.id || crypto.randomUUID(),
      number:
        initialData?.number ||
        generateDocumentNumber('QT', 1, new Date().getFullYear()),
      client_id: data.client_id,
      client_name: data.client_name,
      client_email: data.client_email || '',
      client_address: data.client_address || '',
      issue_date: data.issue_date,
      valid_until: data.valid_until,
      subtotal: calculations.subtotal,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      tax_rate: data.tax_rate,
      tax_amount: calculations.taxAmount,
      total: calculations.total,
      currency: data.currency,
      status: data.status,
      line_items: data.line_items,
      notes: data.notes,
      terms_and_conditions: data.terms_and_conditions,
      version: (initialData?.version ?? 0) + 1,
      created_at: initialData?.created_at ?? new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    onSubmit({ ...data, client_name: quotation.client_name })

    toast.success(
      isEdit
        ? `Quotation "${quotation.number}" updated successfully`
        : `Quotation "${quotation.number}" created successfully`
    )

    // Navigate back to list on success
    navigate({ to: '/quotations', replace: true })
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        {/* Page Header */}
        <div className='flex items-center gap-4'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            onClick={() => navigate({ to: '/quotations' })}
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>
              {isEdit ? 'Edit Quotation' : 'New Quotation'}
            </h2>
            <p className='text-muted-foreground'>
              {isEdit
                ? `Editing ${initialData?.number}`
                : 'Create a professional quotation for your client.'}
            </p>
          </div>
          <div className='ms-auto flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => navigate({ to: '/quotations' })}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={isSubmitting}>
              {isSubmitting && <Loader2 className='me-1 animate-spin' />}
              {isEdit ? 'Update' : 'Create'}
            </Button>
          </div>
        </div>

        <Separator className='my-6' />

        {/* Two-column layout: Main (2/3) + Summary Sidebar (1/3) */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Main Column */}
          <div className='space-y-6 lg:col-span-2'>
            {/* Client & Dates */}
            <Card>
              <CardHeader>
                <CardTitle>Client & Dates</CardTitle>
                <CardDescription>
                  Select the client and set the validity period.
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <ClientSelector
                  clients={mockClients}
                  selectedId={form.watch('client_id')}
                  onSelect={handleSelectClient}
                />
                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='issue_date'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Issue Date *</FormLabel>
                        <FormControl>
                          <Input type='date' {...field} />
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
                          <Input type='date' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name='currency'
                  render={({ field }) => (
                    <FormItem className='max-w-xs'>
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
              <CardContent className='pt-6'>
                <LineItemsTable />
              </CardContent>
            </Card>

            {/* Discount & Tax */}
            <Card>
              <CardHeader>
                <CardTitle>Discount & Tax</CardTitle>
                <CardDescription>
                  Configure discount and tax settings.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-2 gap-6'>
                  <TaxSelector
                    value={form.watch('tax_rate')}
                    onChange={(val) => form.setValue('tax_rate', val)}
                  />
                  <DiscountInput
                    type={form.watch('discount_type')}
                    value={form.watch('discount_value')}
                    onTypeChange={(val) => form.setValue('discount_type', val)}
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
                <CardDescription>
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

          {/* Summary Sidebar */}
          <div className='space-y-6'>
            <Card className='sticky top-4'>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
                <CardDescription>Live calculation preview.</CardDescription>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='flex justify-between text-sm'>
                  <span className='text-muted-foreground'>Subtotal</span>
                  <span className='tabular-nums'>
                    {formatCurrency(calculations.subtotal)}
                  </span>
                </div>
                {calculations.discountAmount > 0 && (
                  <div className='flex justify-between text-sm text-destructive'>
                    <span>Discount</span>
                    <span className='tabular-nums'>
                      -{formatCurrency(calculations.discountAmount)}
                    </span>
                  </div>
                )}
                <div className='flex justify-between text-sm'>
                  <span>Tax ({taxRate}%)</span>
                  <span className='tabular-nums'>
                    {formatCurrency(calculations.taxAmount)}
                  </span>
                </div>
                <Separator />
                <div className='flex justify-between text-lg font-semibold'>
                  <span>Total</span>
                  <span className='tabular-nums'>
                    {formatCurrency(calculations.total)}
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
      </form>
    </FormProvider>
  )
}
