// ========================================
// Recurring Invoice Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { supabase } from '@/lib/supabase/client'
import type { Json } from '@/lib/supabase/database.types'

export interface RecurringInvoiceData {
  id: string
  user_id: string
  client_id: string
  client_name?: string
  frequency: string
  start_date: string
  end_date: string | null
  next_due_date: string
  status: string
  template_data: Json
  created_at: string
  updated_at: string
}

// Database row types (without client_name - it's computed via join)
export type RecurringInsert = {
  client_id: string
  frequency: string
  start_date: string
  end_date?: string | null
  next_due_date: string
  status?: string
  template_data?: Json
  user_id: string
}

export type RecurringUpdate = Partial<{
  client_id: string
  frequency: string
  start_date: string
  end_date: string | null
  next_due_date: string
  status: string
  template_data: Json
}>

export type RecurringInsertInput = Omit<RecurringInsert, 'user_id'>

export function useRecurringInvoices(options?: {
  page?: number
  pageSize?: number
  status?: string | null
}) {
  const { page = 0, pageSize = 10, status } = options ?? {}

  return useQuery<{ data: RecurringInvoiceData[]; count: number }>({
    queryKey: ['recurring-invoices', { page, pageSize, status }],
    queryFn: async () => {
      let query = supabase
        .from('recurring_invoices')
        .select(
          'id, user_id, client_id, frequency, start_date, end_date, next_due_date, status, template_data, created_at, updated_at, clients(name)',
          { count: 'exact' }
        )

      if (status) {
        query = query.eq('status', status)
      }

      const from = page * pageSize
      const to = from + pageSize - 1

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error

      // Flatten nested client name and extract fields from template_data
      const flattened = (data ?? []).map((item) => {
        const templateData =
          (item.template_data as Record<string, unknown>) ?? {}
        const total = (templateData.total as number) ?? 0
        const subtotal = (templateData.subtotal as number) ?? 0
        const taxRate = (templateData.tax_rate as number) ?? 0
        const taxAmount = (templateData.tax_amount as number) ?? 0
        const currency = (templateData.currency as string) ?? 'USD'
        const notes = (templateData.notes as string) ?? ''
        const lineItems =
          (templateData.line_items as Array<Record<string, unknown>>) ?? []

        return {
          ...item,
          number: `RI-${item.id.slice(0, 8).toUpperCase()}`,
          client_name:
            (item as unknown as { clients: { name: string } }).clients?.name ??
            '',
          total,
          subtotal,
          tax_rate: taxRate,
          tax_amount: taxAmount,
          currency,
          notes,
          line_items: lineItems,
        }
      }) as unknown as RecurringInvoiceData[]

      return { data: flattened, count: count ?? 0 }
    },
  })
}

export function useRecurringInvoice(id: string) {
  return useQuery<RecurringInvoiceData>({
    queryKey: ['recurring-invoice', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recurring_invoices')
        .select(
          'id, user_id, client_id, frequency, start_date, end_date, next_due_date, status, template_data, created_at, updated_at, clients(name)'
        )
        .eq('id', id)
        .single()

      if (error) throw error

      // Extract data from template_data
      const templateData = (data.template_data as Record<string, unknown>) ?? {}
      const lineItems =
        (templateData.line_items as Array<{
          id: string
          description: string
          quantity: number
          unit_price: number
          tax_rate: number
          amount: number
        }>) ?? []
      const taxRate = (templateData.tax_rate as number) ?? 0
      const subtotal = (templateData.subtotal as number) ?? 0
      const taxAmount = (templateData.tax_amount as number) ?? 0
      const total = (templateData.total as number) ?? 0
      const currency = (templateData.currency as string) ?? 'USD'
      const notes = (templateData.notes as string) ?? ''

      // Flatten and map to RecurringInvoice shape
      const flattened = {
        id: data.id,
        user_id: data.user_id,
        number: `RI-${data.id.slice(0, 8).toUpperCase()}`,
        client_id: data.client_id,
        client_name:
          (data as unknown as { clients: { name: string } }).clients?.name ??
          '',
        subtotal,
        tax_rate: taxRate,
        tax_amount: taxAmount,
        total,
        currency,
        frequency: data.frequency,
        start_date: data.start_date,
        end_date: data.end_date,
        next_due_date: data.next_due_date,
        status: data.status,
        line_items: lineItems,
        notes,
        template_data: data.template_data,
        created_at: data.created_at,
        updated_at: data.updated_at,
      } as unknown as RecurringInvoiceData

      return flattened
    },
    enabled: !!id,
  })
}

export function useCreateRecurringInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RecurringInsertInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Strip client_name - it's not a database column, only computed via join
      const { client_name, ...insertData } = data as RecurringInsertInput & {
        client_name?: string
      }

      const { data: result, error } = await supabase
        .from('recurring_invoices')
        .insert({ ...insertData, user_id: user.id })
        .select()
        .single()

      if (error) throw error
      return result as RecurringInvoiceData
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoices'],
      })
      await logAudit({
        entityType: 'recurring_invoice',
        entityId: data.id,
        action: 'created',
        details: { frequency: data.frequency } as Json,
      })
      toast.success('Recurring invoice created')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create recurring invoice')
    },
  })
}

export function useUpdateRecurringInvoice(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RecurringUpdate) => {
      // Strip client_name - it's not a database column, only computed via join
      const { client_name, ...updateData } = data as RecurringUpdate & {
        client_name?: string
      }

      const { data: result, error } = await supabase
        .from('recurring_invoices')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoices'],
      })
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoice', id],
      })
      await logAudit({
        entityType: 'recurring_invoice',
        entityId: data.id,
        action: 'updated',
        details: { status: data.status } as Json,
      })
      toast.success('Recurring invoice updated')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update recurring invoice')
    },
  })
}

export function useDeleteRecurringInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('recurring_invoices')
        .delete()
        .eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: async (_id) => {
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoices'],
      })
      await logAudit({
        entityType: 'recurring_invoice',
        entityId: _id,
        action: 'deleted',
      })
      toast.success('Recurring invoice deleted')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete recurring invoice')
    },
  })
}

export function useToggleRecurringInvoiceStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      currentStatus,
    }: {
      id: string
      currentStatus: string
    }) => {
      const newStatus = currentStatus === 'active' ? 'paused' : 'active'

      const { data: result, error } = await supabase
        .from('recurring_invoices')
        .update({ status: newStatus })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoices'],
      })
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoice', data.id],
      })
      await logAudit({
        entityType: 'recurring_invoice',
        entityId: data.id,
        action: 'status_toggled',
        details: { status: data.status } as Json,
      })
      toast.success(
        `Recurring invoice ${data.status === 'active' ? 'activated' : 'paused'}`
      )
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to toggle status')
    },
  })
}
