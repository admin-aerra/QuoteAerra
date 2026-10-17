// ========================================
// Quotation Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { generateDocumentNumber } from '@/lib/document-number'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'

export type QuotationData = Database['public']['Tables']['quotations']['Row']
export type QuotationInsert =
  Database['public']['Tables']['quotations']['Insert']
export type QuotationUpdate =
  Database['public']['Tables']['quotations']['Update']
export type QuotationItemData =
  Database['public']['Tables']['quotation_items']['Row']

// Types for mutations (user_id is injected automatically)
export type QuotationInsertInput = Omit<QuotationInsert, 'user_id'>

// --- Queries ---

export function useQuotations(options?: {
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

  return useQuery<{ data: QuotationData[]; count: number }>({
    queryKey: [
      'quotations',
      { page, pageSize, search, status, clientId, dateFrom, dateTo },
    ],
    queryFn: async () => {
      let query = supabase.from('quotations').select('*', { count: 'exact' })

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

export function useQuotation(id: string) {
  return useQuery<QuotationData>({
    queryKey: ['quotation', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quotations')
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

export function useCreateQuotation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: QuotationInsertInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: result, error } = await supabase
        .from('quotations')
        .insert({ ...data, user_id: user.id } as QuotationInsert)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['quotations'] })
      await logAudit({
        entityType: 'quotation',
        entityId: data.id,
        entityNumber: data.number,
        action: 'created',
        details: { number: data.number, status: data.status },
      })
      toast.success('Quotation created successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to create quotation')
    },
  })
}

export function useUpdateQuotation(id?: string, options?: { silent?: boolean }) {
  const queryClient = useQueryClient()
  const silent = options?.silent ?? false

  return useMutation({
    mutationFn: async ({
      id: overrideId,
      ...data
    }: QuotationUpdate & { id?: string }) => {
      const targetId = overrideId || id
      if (!targetId) throw new Error('Quotation ID is required for update')

      const { data: result, error } = await supabase
        .from('quotations')
        .update(data)
        .eq('id', targetId)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: async (data) => {
      const targetId = data.id
      await queryClient.invalidateQueries({ queryKey: ['quotations'] })
      await queryClient.invalidateQueries({ queryKey: ['quotation', targetId] })
      if (silent) return
      await logAudit({
        entityType: 'quotation',
        entityId: data.id,
        entityNumber: data.number,
        action: 'updated',
        details: { number: data.number, status: data.status },
      })
      toast.success('Quotation updated successfully')
    },
    onError: (error) => {
      // eslint-disable-next-line no-console
      console.error('[useUpdateQuotation] Full error:', {
        message: (error as { message?: string })?.message,
        details: (error as { details?: string })?.details,
        hint: (error as { hint?: string })?.hint,
        code: (error as { code?: string })?.code,
        error,
      })
      handleServerError(error, 'Failed to update quotation')
    },
  })
}

export function useDeleteQuotation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('quotations').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ['quotations'] })
      await queryClient.invalidateQueries({ queryKey: ['quotation', id] })
      await logAudit({
        entityType: 'quotation',
        entityId: id,
        action: 'deleted',
      })
      toast.success('Quotation deleted successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to delete quotation')
    },
  })
}

export function useConvertToInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (quotationId: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Fetch settings
      const { data: settings, error: settingsError } = await supabase
        .from('settings')
        .select('*')
        .single()

      if (settingsError && settingsError.code !== 'PGRST116') {
        throw settingsError
      }

      // Count existing invoices
      const { count: invoiceCount, error: countError } = await supabase
        .from('invoices')
        .select('*', { count: 'exact', head: true })

      if (countError) throw countError

      // Generate invoice number from settings
      const prefix = settings?.invoice_prefix ?? 'INV'
      const startNumber = settings?.invoice_start_number ?? 1
      const sequence = startNumber + (invoiceCount ?? 0)
      const year = new Date().getFullYear()
      const invoiceNumber = generateDocumentNumber(prefix, sequence, year)

      // Fetch quotation data
      const { data: qt, error: qtError } = await supabase
        .from('quotations')
        .select('*')
        .eq('id', quotationId)
        .single()

      if (qtError) throw qtError

      // Create invoice from quotation
      const invoiceData = {
        user_id: user.id,
        number: invoiceNumber,
        client_id: qt.client_id,
        client_name: qt.client_name,
        client_email: qt.client_email,
        client_address: qt.client_address,
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0],
        subtotal: qt.subtotal,
        discount_type: qt.discount_type,
        discount_value: qt.discount_value,
        tax_rate: qt.tax_rate,
        tax_amount: qt.tax_amount,
        total: qt.total,
        amount_paid: 0,
        currency: qt.currency,
        status: 'draft' as string,
        line_items: qt.line_items,
        notes: qt.notes,
        terms_and_conditions: qt.terms_and_conditions,
      }

      const { data: invoice, error: invError } = await supabase
        .from('invoices')
        .insert(invoiceData)
        .select()
        .single()

      if (invError) throw invError

      // Update quotation status to converted
      const { error: updateError } = await supabase
        .from('quotations')
        .update({ status: 'converted' })
        .eq('id', quotationId)

      if (updateError) throw updateError

      return invoice
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['quotations'] })
      await queryClient.invalidateQueries({ queryKey: ['invoices'] })
      toast.success('Quotation converted to invoice')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to convert quotation')
    },
  })
}

export function useTrackQuotationView() {
  return useMutation({
    mutationFn: async (token: string) => {
      const { error } = await supabase
        .from('quotations')
        .update({ viewed_at: new Date().toISOString() })
        .eq('share_token', token)

      if (error) throw error
    },
  })
}

export function useQuotationLineItems(quotationId: string) {
  return useQuery<QuotationItemData[]>({
    queryKey: ['quotation-items', quotationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quotation_items')
        .select('*')
        .eq('quotation_id', quotationId)
        .order('id', { ascending: true })

      if (error) throw error
      return data
    },
    enabled: !!quotationId,
  })
}

export function useCreateQuotationLineItems() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      items: {
        quotation_id: string
        description: string
        quantity: number
        unit_price: number
        tax_rate: number
        amount: number
      }[]
    ) => {
      const { data, error } = await supabase
        .from('quotation_items')
        .insert(items)
        .select()

      if (error) throw error
      return data
    },
    onSuccess: (_data, variables) => {
      const quotationId = variables[0]?.quotation_id
      if (quotationId) {
        queryClient.invalidateQueries({
          queryKey: ['quotation-items', quotationId],
        })
      }
    },
  })
}

export function useDeleteQuotationLineItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('quotation_items')
        .delete()
        .eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotation-items'] })
    },
  })
}
