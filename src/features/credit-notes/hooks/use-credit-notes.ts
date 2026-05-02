// ========================================
// Credit Note Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import type { Database, Json } from '@/lib/supabase/database.types'

export type CreditNoteData =
  Database['public']['Tables']['credit_notes']['Row'] & {
    invoice_number?: string
    client_name?: string
  }
export type CreditNoteInsert =
  Database['public']['Tables']['credit_notes']['Insert']
export type CreditNoteUpdate =
  Database['public']['Tables']['credit_notes']['Update']

export type CreditNoteInsertInput = Omit<CreditNoteInsert, 'user_id'>

// --- Queries ---

export function useCreditNotes(options?: {
  page?: number
  pageSize?: number
  status?: string | null
}) {
  const { page = 0, pageSize = 10, status } = options ?? {}

  return useQuery<{ data: CreditNoteData[]; count: number }>({
    queryKey: ['credit-notes', { page, pageSize, status }],
    queryFn: async () => {
      let query = supabase
        .from('credit_notes')
        .select('*, invoices(number, client_name)', { count: 'exact' })

      if (status) {
        query = query.eq('status', status)
      }

      const from = page * pageSize
      const to = from + pageSize - 1

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error

      // Flatten nested invoice data
      const flattened = (data ?? []).map((item) => {
        const invoice = item.invoices as unknown as {
          number: string
          client_name: string
        } | null
        return {
          ...item,
          invoice_number: invoice?.number ?? '',
          client_name: invoice?.client_name ?? '',
        }
      })

      return { data: flattened, count: count ?? 0 }
    },
  })
}

export function useCreditNote(id: string) {
  return useQuery<CreditNoteData>({
    queryKey: ['credit-note', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('credit_notes')
        .select('*, invoices(number, client_name)')
        .eq('id', id)
        .single()

      if (error) throw error

      const invoice = data.invoices as unknown as {
        number: string
        client_name: string
      } | null
      const flattened = {
        ...data,
        invoice_number: invoice?.number ?? '',
        client_name: invoice?.client_name ?? '',
      }

      return flattened
    },
    enabled: !!id,
  })
}

// --- Mutations ---

export function useCreateCreditNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreditNoteInsertInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: result, error } = await supabase
        .from('credit_notes')
        .insert({ ...data, user_id: user.id } as CreditNoteInsert)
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
        details: { amount: data.amount, reason: data.reason } as Json,
      })
      toast.success('Credit note created successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to create credit note')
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
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['credit-notes'] })
      await queryClient.invalidateQueries({ queryKey: ['credit-note', id] })
      await logAudit({
        entityType: 'credit_note',
        entityId: data.id,
        action: 'updated',
      })
      toast.success('Credit note updated successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to update credit note')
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
      await queryClient.invalidateQueries({ queryKey: ['credit-note', id] })
      await logAudit({
        entityType: 'credit_note',
        entityId: id,
        action: 'deleted',
      })
      toast.success('Credit note deleted successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to delete credit note')
    },
  })
}
