// ========================================
// Credit Note Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { supabase } from '@/lib/supabase/client'
import type { Json } from '@/lib/supabase/database.types'

export interface CreditNoteData {
  id: string
  user_id: string
  invoice_id: string
  invoice_number?: string
  client_name?: string
  number: string
  amount: number
  reason: string
  notes: string | null
  status: string
  date: string
  created_at: string
  updated_at: string
}

export type CreditNoteInsert = {
  invoice_id: string
  client_name: string
  amount: number
  reason: string
  notes?: string | null
  status?: string
  date?: string
  user_id: string
  number?: string
}

export type CreditNoteUpdate = Partial<{
  invoice_id: string
  client_name: string
  amount: number
  reason: string
  notes: string | null
  status: string
  date: string
}>

export type CreditNoteInsertInput = Omit<CreditNoteInsert, 'user_id'>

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

      // Flatten nested invoice data and generate number
      const flattened = (data ?? []).map((item) => {
        const invoiceData = (
          item as unknown as {
            invoices: { number: string; client_name?: string }
          }
        ).invoices
        return {
          ...item,
          number: `CN-${item.id.slice(0, 8).toUpperCase()}`,
          invoice_number: invoiceData?.number ?? '',
          client_name: invoiceData?.client_name ?? '',
        }
      }) as unknown as CreditNoteData[]

      return { data: flattened, count: count ?? 0 }
    },
  })
}

export function useCreditNote(id: string) {
  return useQuery({
    queryKey: ['credit-note', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('credit_notes')
        .select('*, invoices(number, client_name)')
        .eq('id', id)
        .single()

      if (error) throw error

      const invoiceData = (
        data as unknown as {
          invoices: { number: string; client_name?: string }
        }
      ).invoices
      const flattened = {
        ...data,
        number: `CN-${data.id.slice(0, 8).toUpperCase()}`,
        invoice_number: invoiceData?.number ?? '',
        client_name: invoiceData?.client_name ?? '',
      } as unknown as CreditNoteData

      return flattened
    },
    enabled: !!id,
  })
}

export function useCreateCreditNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreditNoteInsertInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Generate the number before inserting
      const insertData = {
        ...data,
        user_id: user.id,
        number: `CN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      }

      const { data: result, error } = await supabase
        .from('credit_notes')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error

      // Flatten result
      const flattened = {
        ...result,
        invoice_number: '',
        client_name: '',
      } as unknown as CreditNoteData

      return flattened
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['credit-notes'] })
      await logAudit({
        entityType: 'credit_note',
        entityId: data.id,
        action: 'created',
        details: { amount: data.amount, reason: data.reason } as Json,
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
      // Strip computed fields that aren't DB columns
      const { invoice_number, client_name, number, ...updateData } =
        data as CreditNoteUpdate & {
          invoice_number?: string
          client_name?: string
          number?: string
        }

      const { data: result, error } = await supabase
        .from('credit_notes')
        .update(updateData)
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
