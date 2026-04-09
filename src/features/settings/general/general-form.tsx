import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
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
import { Separator } from '@/components/ui/separator'

const generalFormSchema = z.object({
  quotation_prefix: z.string().min(1, 'Prefix is required').default('QT'),
  invoice_prefix: z.string().min(1, 'Prefix is required').default('INV'),
  quotation_start_number: z.coerce.number().min(1).default(1),
  invoice_start_number: z.coerce.number().min(1).default(1),
  default_validity_days: z.coerce.number().min(1).default(30),
  default_due_days: z.coerce.number().min(1).default(30),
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
  default_currency: 'USD',
  default_tax_rate: 0,
}

export function GeneralForm() {
  const form = useForm<GeneralFormValues>({
    resolver: zodResolver(generalFormSchema) as never,
    defaultValues,
    mode: 'onChange',
  })

  function onSubmit(_data: GeneralFormValues) {
    // TODO: Replace with actual Supabase mutation
    toast.success('General settings updated successfully')
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        {/* Document Numbering */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Document Numbering</h3>
          <Separator />
          <div className='grid grid-cols-2 gap-4'>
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
          <div className='grid grid-cols-2 gap-4'>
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
          <div className='grid grid-cols-2 gap-4'>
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
          <div className='grid grid-cols-2 gap-4'>
            <FormField
              control={form.control}
              name='default_currency'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Currency</FormLabel>
                  <FormControl>
                    <Input placeholder='USD' {...field} />
                  </FormControl>
                  <FormDescription>ISO 4217 currency code</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='default_tax_rate'
              render={({ field }) => (
                <FormItem>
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

        <Button type='submit' disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && (
            <Loader2 className='me-1 animate-spin' />
          )}
          Update settings
        </Button>
      </form>
    </Form>
  )
}
