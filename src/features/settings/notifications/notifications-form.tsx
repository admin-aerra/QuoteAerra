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
} from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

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

const defaultValues: Partial<NotificationsFormValues> = {
  quotation_viewed: true,
  quotation_accepted: true,
  quotation_rejected: true,
  quotation_expired: true,
  payment_received: true,
  payment_partial: true,
  invoice_overdue: true,
  invoice_upcoming: false,
  marketing_emails: false,
  security_emails: true,
}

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
  const form = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsFormSchema) as never,
    defaultValues,
  })

  function onSubmit(_data: NotificationsFormValues) {
    // TODO: Replace with actual Supabase mutation
    toast.success('Notification preferences updated')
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

        <Button type='submit' disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && (
            <Loader2 className='me-1 animate-spin' />
          )}
          Update notifications
        </Button>
      </form>
    </Form>
  )
}
