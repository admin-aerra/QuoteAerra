// ========================================
// Invoice Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'

export type InvoiceData = Database['public']['Tables']['invoices']['Row']
export type InvoiceInsert = Database['public']['Tables']['invoices']['Insert']
export type InvoiceUpdate = Database['public']['Tables']['invoices']['Update']
export type InvoiceItemData =
  Database['public']['Tables']['invoice_items']['Row']
export type PaymentData = Database['public']['Tables']['payments']['Row']

// Types for mutations (user_id is injected automatically)
export type InvoiceInsertInput = Omit<InvoiceInsert, 'user_id'>

// --- Queries ---

export function useInvoices(options?: {
  page?: number
  pageSize?: number
  search?: string
  status?: string | null
  clientId?: string | null
  dateFrom?: string | null
  dateTo?: string | null
}) {
  const {
    page = 0,
    pageSize = 10,
    search,
    status,
    clientId,
    dateFrom,
    dateTo,
  } = options ?? {}

  return useQuery<{ data: InvoiceData[]; count: number }>({
    queryKey: [
      'invoices',
      { page, pageSize, search, status, clientId, dateFrom, dateTo },
    ],
    queryFn: async () => {
      let query = supabase.from('invoices').select('*', { count: 'exact' })

      if (search) {
        query = query.or(
          `number.ilike.%${search}%,client_name.ilike.%${search}%`
        )
      }
      if (status) {
        query = query.eq('status', status)
      }
      if (clientId) {
        query = query.eq('client_id', clientId)
      }
      if (dateFrom) {
        query = query.gte('issue_date', dateFrom)
      }
      if (dateTo) {
        query = query.lte('issue_date', dateTo)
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

export function useInvoice(id: string) {
  return useQuery<InvoiceData>({
    queryKey: ['invoice', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

// --- Mutations ---

export function useCreateInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: InvoiceInsertInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // amount_due is GENERATED ALWAYS AS (total - amount_paid) STORED
      // (migration 027) — Postgres rejects explicit writes to it.
      // Stripped in a type-regen-proof way (works whether or not the
      // generated column is present in database.types.ts).
      const writable = { ...data }
      delete (writable as Record<string, unknown>).amount_due
      const { data: result, error } = await supabase
        .from('invoices')
        .insert({ ...writable, user_id: user.id })
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] })
      await logAudit({
        entityType: 'invoice',
        entityId: data.id,
        entityNumber: data.number,
        action: 'created',
        details: { number: data.number, status: data.status },
      })
      toast.success('Invoice created successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to create invoice')
    },
  })
}

export function useUpdateInvoice(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: InvoiceUpdate) => {
      // amount_due is GENERATED ALWAYS AS (total - amount_paid) STORED
      // (migration 027) — Postgres rejects explicit writes to it.
      // Stripped in a type-regen-proof way (works whether or not the
      // generated column is present in database.types.ts).
      const writable = { ...data }
      delete (writable as Record<string, unknown>).amount_due
      const { data: result, error } = await supabase
        .from('invoices')
        .update(writable)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] })
      await queryClient.invalidateQueries({ queryKey: ['invoice', id] })
      await logAudit({
        entityType: 'invoice',
        entityId: data.id,
        entityNumber: data.number,
        action: 'updated',
        details: { number: data.number, status: data.status },
      })
      toast.success('Invoice updated successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to update invoice')
    },
  })
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('invoices').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] })
      await queryClient.invalidateQueries({ queryKey: ['invoice', id] })
      await logAudit({
        entityType: 'invoice',
        entityId: id,
        action: 'deleted',
      })
      toast.success('Invoice deleted successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to delete invoice')
    },
  })
}

export function useRecordPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      invoice_id: string
      amount: number
      payment_date: string
      method: string
      notes?: string
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { invoice_id, amount, payment_date, method, notes } = data

      // Insert payment
      const { data: payment, error: paymentError } = await supabase
        .from('payments')
        .insert({
          invoice_id,
          amount,
          payment_date,
          payment_method: method,
          notes,
          user_id: user.id,
        })
        .select()
        .single()

      if (paymentError) throw paymentError

      // Update invoice amount_paid and status
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .select('total, amount_paid')
        .eq('id', invoice_id)
        .single()

      if (invoiceError) throw invoiceError

      const newAmountPaid = (invoice.amount_paid ?? 0) + amount
      const newStatus = newAmountPaid >= invoice.total ? 'paid' : 'partial'

      const { error: updateError } = await supabase
        .from('invoices')
        .update({
          amount_paid: newAmountPaid,
          status: newStatus,
          ...(newStatus === 'paid'
            ? { paid_at: new Date().toISOString() }
            : {}),
        })
        .eq('id', invoice_id)

      if (updateError) throw updateError

      return payment
    },
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] })
      await queryClient.invalidateQueries({
        queryKey: ['invoice', variables.invoice_id],
      })
      await queryClient.invalidateQueries({ queryKey: ['payments'] })
      await logAudit({
        entityType: 'payment',
        entityId: variables.invoice_id,
        action: 'paid',
        details: { amount: variables.amount, method: variables.method },
      })
      toast.success('Payment recorded successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to record payment')
    },
  })
}

export function useMarkAsPaid() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: invoice, error: fetchError } = await supabase
        .from('invoices')
        .select('total')
        .eq('id', id)
        .single()

      if (fetchError) throw fetchError

      const { error } = await supabase
        .from('invoices')
        .update({
          status: 'paid',
          amount_paid: invoice.total,
          paid_at: new Date().toISOString(),
        })
        .eq('id', id)

      if (error) throw error
      return id
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] })
      await queryClient.invalidateQueries({ queryKey: ['invoice', id] })
      await logAudit({
        entityType: 'invoice',
        entityId: id,
        action: 'paid',
      })
      toast.success('Invoice marked as paid')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to mark invoice as paid')
    },
  })
}

export function useInvoicePayments(invoiceId: string) {
  return useQuery<PaymentData[]>({
    queryKey: ['payments', invoiceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('invoice_id', invoiceId)
        .order('payment_date', { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!invoiceId,
  })
}

export function useInvoiceLineItems(invoiceId: string) {
  return useQuery<InvoiceItemData[]>({
    queryKey: ['invoice-items', invoiceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoice_items')
        .select('*')
        .eq('invoice_id', invoiceId)
        .order('id', { ascending: true })

      if (error) throw error
      return data
    },
    enabled: !!invoiceId,
  })
}

export function useCreateInvoiceLineItems() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      items: {
        invoice_id: string
        description: string
        quantity: number
        unit_price: number
        tax_rate: number
        amount: number
      }[]
    ) => {
      const { data, error } = await supabase
        .from('invoice_items')
        .insert(items)
        .select()

      if (error) throw error
      return data
    },
    onSuccess: (_data, variables) => {
      const invoiceId = variables[0]?.invoice_id
      if (invoiceId) {
        queryClient.invalidateQueries({
          queryKey: ['invoice-items', invoiceId],
        })
      }
    },
  })
}
