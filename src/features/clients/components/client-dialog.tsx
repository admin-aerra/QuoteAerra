import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { clientSchema, type ClientFormValues } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { Textarea } from '@/components/ui/textarea'
import {
  useCreateClient,
  useUpdateClient,
  type ClientData,
  type ClientInsertInput,
} from '../hooks/use-clients'
import { useClientsContext } from './clients-provider'

const formSchema = clientSchema

export function ClientDialog() {
  const { open, setOpen, currentClient } = useClientsContext()
  const isEditing = !!currentClient

  const createMutation = useCreateClient()
  const updateMutation = useUpdateClient(currentClient?.id ?? '')

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(formSchema) as never,
    defaultValues: currentClient
      ? {
          name: currentClient.name,
          company: currentClient.company,
          email: currentClient.email ?? '',
          phone: currentClient.phone ?? '',
          address: currentClient.address ?? '',
          tax_number: currentClient.tax_number ?? '',
          notes: currentClient.notes ?? '',
          status: currentClient.status as 'active' | 'inactive',
        }
      : {
          name: '',
          company: '',
          email: '',
          phone: '',
          address: '',
          tax_number: '',
          notes: '',
          status: 'active',
        },
  })

  // Reset form when dialog opens with different client
  useEffect(() => {
    if (open) {
      form.reset(
        currentClient
          ? {
              name: currentClient.name,
              company: currentClient.company,
              email: currentClient.email ?? '',
              phone: currentClient.phone ?? '',
              address: currentClient.address ?? '',
              tax_number: currentClient.tax_number ?? '',
              notes: currentClient.notes ?? '',
              status: currentClient.status as 'active' | 'inactive',
            }
          : {
              name: '',
              company: '',
              email: '',
              phone: '',
              address: '',
              tax_number: '',
              notes: '',
              status: 'active',
            }
      )
    }
  }, [open, currentClient, form])

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  async function onSubmit(data: ClientFormValues) {
    if (isEditing && currentClient) {
      const updateData: Partial<ClientData> = {
        name: data.name,
        company: data.company,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address || null,
        tax_number: data.tax_number || null,
        notes: data.notes || null,
        status: data.status,
      }
      updateMutation.mutate(updateData, {
        onSuccess: () => {
          setOpen(false)
        },
      })
    } else {
      const insertData: ClientInsertInput = {
        name: data.name,
        company: data.company,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address || null,
        tax_number: data.tax_number || null,
        notes: data.notes || null,
        status: data.status,
      }
      createMutation.mutate(insertData, {
        onSuccess: () => {
          setOpen(false)
        },
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Client' : 'Create Client'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the client details below.'
              : 'Fill in the details to add a new client.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            id='client-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input placeholder='John Doe' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='company'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company *</FormLabel>
                    <FormControl>
                      <Input placeholder='Acme Inc.' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type='email'
                        placeholder='john@acme.com'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='phone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder='+1 234 567 890' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='address'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='123 Main St, City, Country'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <FormField
                control={form.control}
                name='tax_number'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tax Number</FormLabel>
                    <FormControl>
                      <Input placeholder='1234567890' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='status'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select status' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='active'>Active</SelectItem>
                        <SelectItem value='inactive'>Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Additional notes about this client...'
                      className='resize-none'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>

        <DialogFooter>
          <Button
            variant='outline'
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type='submit' form='client-form' disabled={isSubmitting}>
            {isSubmitting && <Loader2 className='animate-spin' />}
            {isEditing ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
