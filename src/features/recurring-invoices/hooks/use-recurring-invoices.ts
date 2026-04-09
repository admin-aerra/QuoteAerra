// ========================================
// Recurring Invoice Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import type { Json } from '@/lib/supabase/database.types'

export interface RecurringInvoiceData {
  id: string
  user_id: string
  client_id: string
  frequency: string
  start_date: string
  end_date: string | null
  next_due_date: string
  status: string
  template_data: Json
  created_at: string
  updated_at: string
}

export type RecurringInsert = Omit<
  RecurringInvoiceData,
  'id' | 'created_at' | 'updated_at'
>
export type RecurringUpdate = Partial<
  Omit<RecurringInvoiceData, 'id' | 'user_id' | 'created_at' | 'updated_at'>
>

export function useRecurringInvoices(options?: {
  page?: number
  pageSize?: number
  status?: string | null
}) {
  const { page = 0, pageSize = 10, status } = options ?? {}

  return useQuery({
    queryKey: ['recurring-invoices', { page, pageSize, status }],
    queryFn: async () => {
      let query = supabase
        .from('recurring_invoices')
        .select('*, clients(name)', { count: 'exact' })

      if (status) {
        query = query.eq('status', status)
      }

      const from = page * pageSize
      const to = from + pageSize - 1

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error
      return { data, count: count ?? 0 }
    },
  })
}

export function useRecurringInvoice(id: string) {
  return useQuery({
    queryKey: ['recurring-invoice', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recurring_invoices')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

export function useCreateRecurringInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: RecurringInsert) => {
      const { data: result, error } = await supabase
        .from('recurring_invoices')
        .insert(data)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoices'],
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
      const { data: result, error } = await supabase
        .from('recurring_invoices')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoices'],
      })
      await queryClient.invalidateQueries({
        queryKey: ['recurring-invoice', id],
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
      toast.success('Recurring invoice deleted')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete recurring invoice')
    },
  })
}
