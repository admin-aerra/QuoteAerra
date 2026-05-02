// ========================================
// Template Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import type { Json } from '@/lib/supabase/database.types'

export interface TemplateData {
  id: string
  user_id: string | null
  name: string
  type: string
  description: string | null
  is_default: boolean | null
  is_system: boolean | null
  thumbnail_url: string | null
  layout: Json
  styles: Json | null
  created_at: string | null
  updated_at: string | null
}

export type TemplateInsert = Omit<
  TemplateData,
  'id' | 'created_at' | 'updated_at'
>
export type TemplateUpdate = Partial<
  Omit<TemplateData, 'id' | 'user_id' | 'created_at' | 'updated_at'>
>

export function useTemplates(options?: { type?: string | null }) {
  const { type } = options ?? {}

  return useQuery<TemplateData[]>({
    queryKey: ['templates', { type }],
    queryFn: async () => {
      let query = supabase.from('templates').select('*')

      if (type) {
        query = query.eq('type', type)
      }

      const { data, error } = await query.order('created_at', {
        ascending: false,
      })

      if (error) throw error
      return data
    },
  })
}

export function useTemplate(id: string) {
  return useQuery<TemplateData>({
    queryKey: ['template', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

export function useCreateTemplate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: TemplateInsert) => {
      const { data: result, error } = await supabase
        .from('templates')
        .insert(data)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template created')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to create template')
    },
  })
}

export function useUpdateTemplate(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: TemplateUpdate) => {
      const { data: result, error } = await supabase
        .from('templates')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template updated')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to update template')
    },
  })
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('templates').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template deleted')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to delete template')
    },
  })
}
