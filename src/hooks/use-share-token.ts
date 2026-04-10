// ========================================
// Share Token Hooks — Supabase + React Query
// ========================================
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { logAudit } from '@/lib/audit-logger'
import { supabase } from '@/lib/supabase/client'

/**
 * Generate a share token for a quotation or invoice.
 * The token is a UUID stored in the `share_tokens` table.
 * Public routes (`/q/:token`, `/i/:token`) use this to look up the document
 * without authentication (RLS policy allows SELECT on valid tokens).
 */
export function useGenerateShareToken() {
  return useMutation({
    mutationFn: async ({
      entityType,
      entityId,
      expiresInDays = 30,
    }: {
      entityType: 'quotation' | 'invoice'
      entityId: string
      expiresInDays?: number
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const token = crypto.randomUUID()
      const expiresAt = new Date(
        Date.now() + expiresInDays * 24 * 60 * 60 * 1000
      ).toISOString()

      // Upsert — replaces existing token if one already exists for this entity
      const { data: _data, error } = await supabase
        .from('share_tokens')
        .upsert(
          {
            user_id: user.id,
            entity_type: entityType,
            entity_id: entityId,
            token,
            expires_at: expiresAt,
          },
          {
            onConflict: 'entity_type,entity_id',
          }
        )
        .select()
        .single()

      if (error) throw error
      return { token, expires_at: expiresAt }
    },
    onSuccess: async (_data, variables) => {
      await logAudit({
        entityType: variables.entityType,
        entityId: variables.entityId,
        action: 'shared',
        details: { message: 'Share link generated' },
      })
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to generate share link')
    },
  })
}

/**
 * Delete an existing share token for an entity.
 */
export function useDeleteShareToken() {
  return useMutation({
    mutationFn: async ({
      entityType,
      entityId,
    }: {
      entityType: 'quotation' | 'invoice'
      entityId: string
    }) => {
      const { error } = await supabase
        .from('share_tokens')
        .delete()
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)

      if (error) throw error
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to revoke share link')
    },
  })
}
