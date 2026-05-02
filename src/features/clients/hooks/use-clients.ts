// ========================================
// Client Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'

export type ClientData = Database['public']['Tables']['clients']['Row']
export type ClientInsert = Database['public']['Tables']['clients']['Insert']
export type ClientUpdate = Database['public']['Tables']['clients']['Update']

// --- Queries ---

export function useClients(options?: {
  page?: number
  pageSize?: number
  search?: string
  status?: string | null
}) {
  const { page = 0, pageSize = 10, search, status } = options ?? {}

  return useQuery<{ data: ClientData[]; count: number }>({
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
      return { data, count: count ?? 0 }
    },
  })
}

export function useClient(id: string) {
  return useQuery<ClientData>({
    queryKey: ['client', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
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
      return result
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
      handleServerError(error, 'Failed to create client')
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
      return result
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] })
      await queryClient.invalidateQueries({ queryKey: ['client', id] })
      await logAudit({
        entityType: 'client',
        entityId: data.id,
        entityNumber: data.name,
        action: 'updated',
      })
      toast.success('Client updated successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to update client')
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
      handleServerError(error, 'Failed to delete client')
    },
  })
}
