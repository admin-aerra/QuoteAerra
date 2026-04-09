// ========================================
// Credit Note Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { supabase } from '@/lib/supabase/client'

export interface CreditNoteData {
  id: string
  user_id: string
  invoice_id: string
  amount: number
  reason: string
  notes: string | null
  status: string
  date: string
  created_at: string
  updated_at: string
}

export type CreditNoteInsert = Omit<
  CreditNoteData,
  'id' | 'created_at' | 'updated_at'
>
export type CreditNoteUpdate = Partial<
  Omit<CreditNoteData, 'id' | 'user_id' | 'created_at' | 'updated_at'>
>

export function useCreditNotes(options?: {
  page?: number
  pageSize?: number
  status?: string | null
}) {
  const { page = 0, pageSize = 10, status } = options ?? {}

  return useQuery({
    queryKey: ['credit-notes', { page, pageSize, status }],
    queryFn: async () => {
      let query = supabase
        .from('credit_notes')
        .select('*, invoices(number)', { count: 'exact' })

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

export function useCreditNote(id: string) {
  return useQuery({
    queryKey: ['credit-note', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('credit_notes')
        .select('*, invoices(*)')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

export function useCreateCreditNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreditNoteInsert) => {
      const { data: result, error } = await supabase
        .from('credit_notes')
        .insert(data)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['credit-notes'] })
      await logAudit({
        entityType: 'credit_note',
        entityId: data.id,
        action: 'created',
        details: { amount: data.amount, reason: data.reason },
      })
      toast.success('Credit note created')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create credit note')
    },
  })
}

export function useUpdateCreditNote(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreditNoteUpdate) => {
      const { data: result, error } = await supabase
        .from('credit_notes')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['credit-notes'] })
      toast.success('Credit note updated')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update credit note')
    },
  })
}

export function useDeleteCreditNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('credit_notes')
        .delete()
        .eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ['credit-notes'] })
      await logAudit({
        entityType: 'credit_note',
        entityId: id,
        action: 'deleted',
      })
      toast.success('Credit note deleted')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete credit note')
    },
  })
}
