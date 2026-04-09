// ========================================
// Client Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { supabase } from '@/lib/supabase/client'

export interface ClientData {
  id: string
  user_id: string
  name: string
  company: string
  email: string | null
  phone: string | null
  address: string | null
  tax_number: string | null
  notes: string | null
  status: string
  created_at: string
  updated_at: string
}

export type ClientInsert = Omit<ClientData, 'id' | 'created_at' | 'updated_at'>
export type ClientUpdate = Partial<
  Omit<ClientData, 'id' | 'user_id' | 'created_at' | 'updated_at'>
>

// --- Queries ---

export function useClients(options?: {
  page?: number
  pageSize?: number
  search?: string
  status?: string | null
}) {
  const { page = 0, pageSize = 10, search, status } = options ?? {}

  return useQuery({
    queryKey: ['clients', { page, pageSize, search, status }],
    queryFn: async () => {
      let query = supabase.from('clients').select('*', { count: 'exact' })

      if (search) {
        query = query.or(
          `name.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%`
        )
      }
      if (status) {
        query = query.eq('status', status)
      }

      const from = page * pageSize
      const to = from + pageSize - 1

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) throw error
      return { data: data as ClientData[] | null, count: count ?? 0 }
    },
  })
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ['client', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data as ClientData
    },
    enabled: !!id,
  })
}

// Types for mutations (user_id is injected automatically)
export type ClientInsertInput = Omit<ClientInsert, 'user_id'>

// --- Mutations ---

export function useCreateClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: ClientInsertInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: result, error } = await supabase
        .from('clients')
        .insert({ ...data, user_id: user.id })
        .select()
        .single()

      if (error) throw error
      return result as ClientData
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] })
      await logAudit({
        entityType: 'client',
        entityId: data.id,
        entityNumber: data.name,
        action: 'created',
        details: { name: data.name, company: data.company },
      })
      toast.success('Client created successfully')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create client')
    },
  })
}

export function useUpdateClient(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: ClientUpdate) => {
      const { data: result, error } = await supabase
        .from('clients')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result as ClientData
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] })
      await queryClient.invalidateQueries({ queryKey: ['client', id] })
      await logAudit({
        entityType: 'client',
        entityId: data.id,
        entityNumber: data.name,
        action: 'updated',
        details: { name: data.name },
      })
      toast.success('Client updated successfully')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update client')
    },
  })
}

export function useDeleteClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('clients').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] })
      await queryClient.invalidateQueries({ queryKey: ['client', id] })
      await logAudit({
        entityType: 'client',
        entityId: id,
        action: 'deleted',
      })
      toast.success('Client deleted successfully')
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete client')
    },
  })
}
