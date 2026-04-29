// ========================================
// Settings Hooks — Supabase + React Query
// ========================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'

export interface SettingsData {
  id: string
  user_id: string
  quotation_prefix: string
  invoice_prefix: string
  quotation_start_number: number
  invoice_start_number: number
  default_validity_days: number
  default_due_days: number
  default_currency: string
  default_tax_rate: number
  default_quotation_terms: string | null
  default_invoice_terms: string | null
  country_code: string
  created_at: string
  updated_at: string
}

// For mutations — user_id is auto-injected
export type SettingsUpsert = Omit<
  SettingsData,
  'id' | 'created_at' | 'updated_at'
>

export function useSettings() {
  return useQuery({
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

      return data
    },
  })
}

export function useUpsertSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Omit<SettingsUpsert, 'user_id'>) => {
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
      toast.error(error.message || 'Failed to save settings')
    },
  })
}
