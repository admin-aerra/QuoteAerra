/* eslint-disable react-hooks/incompatible-library */
import { useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm, FormProvider, type DefaultValues } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, ArrowLeft, Check, ChevronsUpDown } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/formatters'
import type { CreditNote } from '@/lib/types'
import { cn } from '@/lib/utils'
import { UnsavedChanges } from '@/hooks/use-unsaved-changes'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
import { useInvoices } from '@/features/invoices/hooks/use-invoices'
import { useSettings } from '@/features/settings/hooks/use-settings'
import {
  useCreateCreditNote,
  useUpdateCreditNote,
} from '../hooks/use-credit-notes'

const CREDIT_NOTE_REASONS = [
  { value: 'overpayment', label: 'Overpayment' },
  { value: 'cancelled_service', label: 'Cancelled Service Refund' },
  { value: 'pricing_error', label: 'Pricing Error Correction' },
  { value: 'product_return', label: 'Product Return' },
  { value: 'retroactive_discount', label: 'Retroactive Discount' },
  { value: 'duplicate_payment', label: 'Duplicate Payment' },
  { value: 'other', label: 'Other' },
]

const creditNoteSchema = z.object({
  invoice_id: z.string().min(1, 'Invoice is required'),
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0'),
  reason: z.string().min(1, 'Reason is required'),
  notes: z.string().optional(),
  status: z.enum(['draft', 'issued', 'applied', 'cancelled']).default('draft'),
})

export type CreditNoteFormValues = z.infer<typeof creditNoteSchema>

interface CreditNoteFormProps {
  initialData?: CreditNote
  mode: 'create' | 'edit'
}

export function CreditNoteForm({ initialData, mode }: CreditNoteFormProps) {
  const navigate = useNavigate()
  const isEdit = mode === 'edit'

  const createMutation = useCreateCreditNote()
  const updateMutation = useUpdateCreditNote(initialData?.id ?? '')
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const { data: settings } = useSettings()
  const defaultCurrency = settings?.default_currency ?? 'USD'

  // Fetch invoices for the selector
  const { data: invoicesData, isLoading: invoicesLoading } = useInvoices({
    pageSize: 100,
  })
  const invoices = invoicesData?.data ?? []

  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(
    initialData?.invoice_id ?? ''
  )
  const selectedInvoice = invoices.find((i) => i.id === selectedInvoiceId)

  const defaultValues = useMemo<DefaultValues<CreditNoteFormValues>>(() => {
    if (initialData) {
      return {
        invoice_id: initialData.invoice_id,
        amount: initialData.amount,
        reason:
          initialData.reason.toLowerCase().replace(/\s+/g, '_') || 'other',
        notes: initialData.notes ?? '',
        status: initialData.status,
      }
    }
    return {
      invoice_id: '',
      amount: 0,
      reason: '',
      notes: '',
      status: 'draft',
    }
  }, [initialData])

  const form = useForm<CreditNoteFormValues>({
    resolver: zodResolver(creditNoteSchema) as never,
    defaultValues,
    mode: 'onChange',
  })

  function handleSubmit(data: CreditNoteFormValues) {
    if (!selectedInvoice) {
      toast.error('Please select an invoice')
      return
    }

    const creditNoteData = {
      invoice_id: data.invoice_id,
      client_name: selectedInvoice.client_name,
      amount: data.amount,
      reason:
        CREDIT_NOTE_REASONS.find((r) => r.value === data.reason)?.label ??
        data.reason,
      notes: data.notes ?? null,
      status: data.status,
      date: new Date().toISOString().split('T')[0],
      number: `CN-${Date.now()}`, // Generate a temporary number
    }

    if (isEdit && initialData) {
      // On edit, don't send date — it's fixed
      const { date, ...updateData } = creditNoteData
      updateMutation.mutate(updateData as never, {
        onSuccess: () => {
          form.reset(data)
          navigate({ to: '/credit-notes', replace: true })
        },
      })
    } else {
      createMutation.mutate(creditNoteData, {
        onSuccess: () => {
          form.reset(data)
          navigate({ to: '/credit-notes', replace: true })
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
          <div className='flex items-center gap-4'>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={() => navigate({ to: '/credit-notes' })}
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <div>
              <h2 className='text-2xl font-bold tracking-tight'>
                {isEdit ? 'Edit Credit Note' : 'New Credit Note'}
              </h2>
              <p className='text-muted-foreground'>
                {isEdit
                  ? `Editing ${initialData?.number}`
                  : 'Issue a credit note for a client.'}
              </p>
            </div>
            <div className='ms-auto flex items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => navigate({ to: '/credit-notes' })}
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

          <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
            {/* Main Column */}
            <div className='space-y-6 lg:col-span-2'>
              {/* Invoice & Amount */}
              <Card>
                <CardHeader>
                  <CardTitle>Invoice & Amount</CardTitle>
                  <CardDescription>
                    Select the invoice this credit note applies to.
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {/* Dynamic Invoice Selector */}
                  <FormField
                    control={form.control}
                    name='invoice_id'
                    render={({ field }) => (
                      <FormItem className='flex flex-col'>
                        <FormLabel>Linked Invoice *</FormLabel>
                        <Popover
                          open={invoiceOpen}
                          onOpenChange={setInvoiceOpen}
                        >
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant='outline'
                                role='combobox'
                                className={cn(
                                  'w-full justify-between',
                                  !field.value && 'text-muted-foreground'
                                )}
                              >
                                {invoicesLoading ? (
                                  <Skeleton className='h-4 w-48' />
                                ) : selectedInvoice ? (
                                  <span className='flex items-center gap-2'>
                                    <span className='font-medium'>
                                      {selectedInvoice.number}
                                    </span>
                                    <span className='text-sm text-muted-foreground'>
                                      {selectedInvoice.client_name} —{' '}
                                      {formatCurrency(selectedInvoice.total)}
                                    </span>
                                  </span>
                                ) : (
                                  'Select an invoice...'
                                )}
                                <ChevronsUpDown className='ms-2 h-4 w-4 shrink-0 opacity-50' />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className='w-[--radix-popover-trigger-width] p-0'
                            align='start'
                          >
                            <Command>
                              <CommandInput placeholder='Search invoices...' />
                              <CommandList>
                                <CommandEmpty>No invoices found.</CommandEmpty>
                                <CommandGroup>
                                  {invoices.map((inv) => (
                                    <CommandItem
                                      key={inv.id}
                                      value={`${inv.number} ${inv.client_name}`}
                                      onSelect={() => {
                                        form.setValue('invoice_id', inv.id)
                                        setSelectedInvoiceId(inv.id)
                                        setInvoiceOpen(false)
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'me-2 h-4 w-4',
                                          selectedInvoiceId === inv.id
                                            ? 'opacity-100'
                                            : 'opacity-0'
                                        )}
                                      />
                                      <span className='font-medium'>
                                        {inv.number}
                                      </span>
                                      <span className='text-xs text-muted-foreground'>
                                        {inv.client_name} —{' '}
                                        {formatCurrency(inv.total)}
                                      </span>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='amount'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Credit Amount *</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            step='0.01'
                            min={0.01}
                            {...field}
                          />
                        </FormControl>
                        {selectedInvoice && (
                          <p className='text-sm text-muted-foreground'>
                            Invoice total:{' '}
                            <span className='font-medium'>
                              {formatCurrency(selectedInvoice.total)}
                            </span>
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Reason & Notes */}
              <Card>
                <CardHeader>
                  <CardTitle>Reason & Notes</CardTitle>
                  <CardDescription>
                    Specify why this credit note is being issued.
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <FormField
                    control={form.control}
                    name='reason'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a reason...' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CREDIT_NOTE_REASONS.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                {r.label}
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
                            placeholder='Additional details about this credit note...'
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
              <Card className='lg:sticky lg:top-4'>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                  <CardDescription>Credit note overview.</CardDescription>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-muted-foreground'>Credit Amount</span>
                    <span className='font-semibold text-destructive tabular-nums'>
                      {form.watch('amount') > 0
                        ? formatCurrency(form.watch('amount'), defaultCurrency)
                        : '—'}
                    </span>
                  </div>
                  {selectedInvoice && (
                    <>
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>Invoice</span>
                        <span className='tabular-nums'>
                          {selectedInvoice.number}
                        </span>
                      </div>
                      <div className='flex justify-between text-sm'>
                        <span className='text-muted-foreground'>Client</span>
                        <span className='tabular-nums'>
                          {selectedInvoice.client_name}
                        </span>
                      </div>
                    </>
                  )}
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
                                  <SelectItem value='draft'>Draft</SelectItem>
                                  <SelectItem value='issued'>Issued</SelectItem>
                                  <SelectItem value='applied'>
                                    Applied
                                  </SelectItem>
                                  <SelectItem value='cancelled'>
                                    Cancelled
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
        </form>
      </FormProvider>
    </div>
  )
}
