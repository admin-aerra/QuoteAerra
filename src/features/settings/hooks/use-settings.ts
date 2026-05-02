// ========================================
// Settings Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'

export type SettingsData = Database['public']['Tables']['settings']['Row']

// For mutations — user_id is auto-injected
export type SettingsUpsert = Database['public']['Tables']['settings']['Insert']

export function useSettings() {
  return useQuery<SettingsData | null>({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .single()

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows found (settings not yet created)
        throw error
      }

      return data as SettingsData | null
    },
  })
}

export function useUpsertSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      data: Omit<SettingsUpsert, 'user_id' | 'id' | 'created_at' | 'updated_at'>
    ) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Upsert: insert if not exists, update if exists
      const { data: result, error } = await supabase
        .from('settings')
        .upsert({ ...data, user_id: user.id }, { onConflict: 'user_id' })
        .select()
        .single()

      if (error) throw error
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings saved successfully')
    },
    onError: (error) => {
      handleServerError(error, 'Failed to save settings')
    },
  })
}
