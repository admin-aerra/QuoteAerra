import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { CURRENCIES, COUNTRIES } from '@/lib/currency'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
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
import {
  useSettings,
  useUpsertSettings,
  type SettingsData,
} from '../hooks/use-settings'

const generalFormSchema = z.object({
  quotation_prefix: z.string().min(1, 'Prefix is required').default('QT'),
  invoice_prefix: z.string().min(1, 'Prefix is required').default('INV'),
  quotation_start_number: z.coerce.number().min(1).default(1),
  invoice_start_number: z.coerce.number().min(1).default(1),
  default_validity_days: z.coerce.number().min(1).default(30),
  default_due_days: z.coerce.number().min(1).default(30),
  country_code: z.string().min(2).default('US'),
  default_currency: z.string().min(3).default('USD'),
  default_tax_rate: z.coerce.number().min(0).max(100).default(0),
})

type GeneralFormValues = z.infer<typeof generalFormSchema>

const defaultValues: Partial<GeneralFormValues> = {
  quotation_prefix: 'QT',
  invoice_prefix: 'INV',
  quotation_start_number: 1,
  invoice_start_number: 1,
  default_validity_days: 30,
  default_due_days: 30,
  country_code: 'US',
  default_currency: 'USD',
  default_tax_rate: 0,
}

function mapSettingsToForm(settings: SettingsData | null): GeneralFormValues {
  if (!settings) return defaultValues as GeneralFormValues
  return {
    quotation_prefix: settings.quotation_prefix || 'QT',
    invoice_prefix: settings.invoice_prefix || 'INV',
    quotation_start_number: settings.quotation_start_number ?? 1,
    invoice_start_number: settings.invoice_start_number ?? 1,
    default_validity_days: settings.default_validity_days ?? 30,
    default_due_days: settings.default_due_days ?? 30,
    country_code: settings.country_code || 'US',
    default_currency: settings.default_currency || 'USD',
    default_tax_rate: settings.default_tax_rate ?? 0,
  }
}

export function GeneralForm() {
  const { data: settings, isLoading } = useSettings()
  const upsertMutation = useUpsertSettings()

  const form = useForm<GeneralFormValues>({
    resolver: zodResolver(generalFormSchema) as never,
    defaultValues,
    mode: 'onChange',
  })

  // Populate form with existing settings from Supabase
  useEffect(() => {
    if (settings) {
      form.reset(mapSettingsToForm(settings))
    }
  }, [settings, form])

  function onSubmit(data: GeneralFormValues) {
    upsertMutation.mutate({
      ...data,
      default_quotation_terms: settings?.default_quotation_terms ?? null,
      default_invoice_terms: settings?.default_invoice_terms ?? null,
    })
  }

  if (isLoading) {
    return (
      <div className='space-y-8'>
        <Skeleton className='h-6 w-40' />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className='h-10 w-full' />
        ))}
        <Skeleton className='h-10 w-32' />
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        {/* Document Numbering */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Document Numbering</h3>
          <Separator />
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <FormField
              control={form.control}
              name='quotation_prefix'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quotation Prefix</FormLabel>
                  <FormControl>
                    <Input placeholder='QT' {...field} />
                  </FormControl>
                  <FormDescription>
                    Prefix for quotation numbers (e.g., QT-2026-0001)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='invoice_prefix'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invoice Prefix</FormLabel>
                  <FormControl>
                    <Input placeholder='INV' {...field} />
                  </FormControl>
                  <FormDescription>
                    Prefix for invoice numbers (e.g., INV-2026-0001)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <FormField
              control={form.control}
              name='quotation_start_number'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quotation Start Number</FormLabel>
                  <FormControl>
                    <Input type='number' min={1} {...field} />
                  </FormControl>
                  <FormDescription>
                    Starting number for quotations
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='invoice_start_number'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invoice Start Number</FormLabel>
                  <FormControl>
                    <Input type='number' min={1} {...field} />
                  </FormControl>
                  <FormDescription>
                    Starting number for invoices
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Default Dates */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Default Dates</h3>
          <Separator />
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <FormField
              control={form.control}
              name='default_validity_days'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Validity (Days)</FormLabel>
                  <FormControl>
                    <Input type='number' min={1} {...field} />
                  </FormControl>
                  <FormDescription>
                    How long quotations remain valid
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='default_due_days'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Due Date (Days)</FormLabel>
                  <FormControl>
                    <Input type='number' min={1} {...field} />
                  </FormControl>
                  <FormDescription>
                    Days until invoice payment is due
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Defaults */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Defaults</h3>
          <Separator />
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <FormField
              control={form.control}
              name='country_code'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select a country' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {COUNTRIES.map((country) => (
                        <SelectItem key={country.value} value={country.value}>
                          {country.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Your business country</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='default_currency'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Currency</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select a currency' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Default currency for all documents
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className='grid grid-cols-1 gap-4'>
            <FormField
              control={form.control}
              name='default_tax_rate'
              render={({ field }) => (
                <FormItem className='max-w-xs'>
                  <FormLabel>Default Tax Rate (%)</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min={0}
                      max={100}
                      step='0.01'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Applied to new documents by default
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Button type='submit' disabled={upsertMutation.isPending}>
          {upsertMutation.isPending && (
            <Loader2 className='me-1 animate-spin' />
          )}
          Update settings
        </Button>
      </form>
    </Form>
  )
}
