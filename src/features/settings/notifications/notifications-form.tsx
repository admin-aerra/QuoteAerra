import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Json } from '@/lib/supabase/database.types'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { useSettings, useUpsertSettings } from '../hooks/use-settings'

const notificationsFormSchema = z.object({
  quotation_viewed: z.boolean().default(true),
  quotation_accepted: z.boolean().default(true),
  quotation_rejected: z.boolean().default(true),
  quotation_expired: z.boolean().default(true),
  payment_received: z.boolean().default(true),
  payment_partial: z.boolean().default(true),
  invoice_overdue: z.boolean().default(true),
  invoice_upcoming: z.boolean().default(false),
  marketing_emails: z.boolean().default(false),
  security_emails: z.boolean().default(true),
})

type NotificationsFormValues = z.infer<typeof notificationsFormSchema>

function NotificationToggle({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
      <div className='space-y-0.5'>
        <FormLabel className='text-base'>{title}</FormLabel>
        <FormDescription>{description}</FormDescription>
      </div>
      <FormControl>
        <Switch checked={checked} onCheckedChange={onCheckedChange} />
      </FormControl>
    </FormItem>
  )
}

export function NotificationsForm() {
  const { data: settings, isLoading } = useSettings()
  const upsertMutation = useUpsertSettings()

  // Extract notification preferences from settings JSON
  const notificationPrefs = ((settings as Record<string, unknown>)
    ?.notification_preferences ?? {}) as Record<string, boolean>

  const formDefaultValues: Partial<NotificationsFormValues> = {
    quotation_viewed: notificationPrefs.quotation_viewed ?? true,
    quotation_accepted: notificationPrefs.quotation_accepted ?? true,
    quotation_rejected: notificationPrefs.quotation_rejected ?? true,
    quotation_expired: notificationPrefs.quotation_expired ?? true,
    payment_received: notificationPrefs.payment_received ?? true,
    payment_partial: notificationPrefs.payment_partial ?? true,
    invoice_overdue: notificationPrefs.invoice_overdue ?? true,
    invoice_upcoming: notificationPrefs.invoice_upcoming ?? false,
    marketing_emails: notificationPrefs.marketing_emails ?? false,
    security_emails: notificationPrefs.security_emails ?? true,
  }

  const form = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsFormSchema) as never,
    defaultValues: formDefaultValues,
  })

  useEffect(() => {
    if (settings) {
      const prefs = ((settings as Record<string, unknown>)
        ?.notification_preferences ?? {}) as Record<string, boolean>
      form.reset({
        quotation_viewed: prefs.quotation_viewed ?? true,
        quotation_accepted: prefs.quotation_accepted ?? true,
        quotation_rejected: prefs.quotation_rejected ?? true,
        quotation_expired: prefs.quotation_expired ?? true,
        payment_received: prefs.payment_received ?? true,
        payment_partial: prefs.payment_partial ?? true,
        invoice_overdue: prefs.invoice_overdue ?? true,
        invoice_upcoming: prefs.invoice_upcoming ?? false,
        marketing_emails: prefs.marketing_emails ?? false,
        security_emails: prefs.security_emails ?? true,
      })
    }
  }, [settings, form])

  function onSubmit(data: NotificationsFormValues) {
    const notificationPrefs = {
      quotation_viewed: data.quotation_viewed,
      quotation_accepted: data.quotation_accepted,
      quotation_rejected: data.quotation_rejected,
      quotation_expired: data.quotation_expired,
      payment_received: data.payment_received,
      payment_partial: data.payment_partial,
      invoice_overdue: data.invoice_overdue,
      invoice_upcoming: data.invoice_upcoming,
      marketing_emails: data.marketing_emails,
      security_emails: data.security_emails,
    } as Json

    upsertMutation.mutate({
      quotation_prefix: settings?.quotation_prefix ?? 'QT',
      invoice_prefix: settings?.invoice_prefix ?? 'INV',
      quotation_start_number: settings?.quotation_start_number ?? 1,
      invoice_start_number: settings?.invoice_start_number ?? 1,
      default_validity_days: settings?.default_validity_days ?? 30,
      default_due_days: settings?.default_due_days ?? 30,
      default_currency: settings?.default_currency ?? 'USD',
      default_tax_rate: settings?.default_tax_rate ?? 0,
      default_quotation_terms: settings?.default_quotation_terms ?? null,
      default_invoice_terms: settings?.default_invoice_terms ?? null,
      country_code: settings?.country_code ?? 'US',
    })

    // For now, store notification preferences in a separate localStorage fallback
    // since the settings table doesn't have dedicated notification columns
    localStorage.setItem(
      'notification_preferences',
      JSON.stringify(notificationPrefs)
    )
    toast.success('Notification preferences updated')
  }

  if (isLoading) {
    return (
      <div className='space-y-8'>
        <Skeleton className='h-6 w-40' />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className='h-16 w-full rounded-lg border' />
        ))}
        <Skeleton className='h-10 w-40' />
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        {/* Quotation Notifications */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Quotations</h3>
          <Separator />
          <div className='space-y-2'>
            <FormField
              control={form.control}
              name='quotation_viewed'
              render={({ field }) => (
                <NotificationToggle
                  title='Quotation viewed'
                  description='When a client opens your quotation link.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='quotation_accepted'
              render={({ field }) => (
                <NotificationToggle
                  title='Quotation accepted'
                  description='When a client accepts your quotation.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='quotation_rejected'
              render={({ field }) => (
                <NotificationToggle
                  title='Quotation rejected'
                  description='When a client rejects your quotation.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='quotation_expired'
              render={({ field }) => (
                <NotificationToggle
                  title='Quotation expired'
                  description='When a quotation passes its validity date.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
        </div>

        {/* Payment Notifications */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Payments</h3>
          <Separator />
          <div className='space-y-2'>
            <FormField
              control={form.control}
              name='payment_received'
              render={({ field }) => (
                <NotificationToggle
                  title='Payment received'
                  description='When a full payment is recorded.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='payment_partial'
              render={({ field }) => (
                <NotificationToggle
                  title='Partial payment'
                  description='When a partial payment is recorded.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='invoice_overdue'
              render={({ field }) => (
                <NotificationToggle
                  title='Invoice overdue'
                  description='When an invoice passes its due date without payment.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='invoice_upcoming'
              render={({ field }) => (
                <NotificationToggle
                  title='Upcoming invoice'
                  description='Reminder before an invoice is due.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
        </div>

        {/* Other */}
        <div className='space-y-4'>
          <h3 className='text-lg font-medium'>Other</h3>
          <Separator />
          <div className='space-y-2'>
            <FormField
              control={form.control}
              name='marketing_emails'
              render={({ field }) => (
                <NotificationToggle
                  title='Product updates'
                  description='Receive emails about new features and improvements.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name='security_emails'
              render={({ field }) => (
                <NotificationToggle
                  title='Security alerts'
                  description='Important security notifications. Cannot be disabled.'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
        </div>

        <Button type='submit' disabled={upsertMutation.isPending}>
          {upsertMutation.isPending && (
            <Loader2 className='me-1 animate-spin' />
          )}
          Update notifications
        </Button>
      </form>
    </Form>
  )
}
