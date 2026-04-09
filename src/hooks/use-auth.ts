import { useEffect, useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { supabase } from '@/lib/supabase/client'

/**
 * Hook to access auth state and perform auth actions.
 * Usage: const { user, isAuthenticated, isLoading, signOut } = useAuth()
 */
export function useAuth() {
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const signOut = useAuthStore((state) => state.signOut)
  const reset = useAuthStore((state) => state.reset)

  return { user, isLoading, isAuthenticated, signOut, reset }
}

/**
 * Hook to initialize the Supabase auth listener on mount.
 * Should be called once at the app root level.
 */
export function useAuthInitializer() {
  const setUser = useAuthStore((state) => state.setUser)
  const setLoading = useAuthStore((state) => state.setLoading)

  useEffect(() => {
    // Check initial session
    async function getInitialSession() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        setUser(session?.user ?? null)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [setUser, setLoading])
}

/**
 * Hook to get the current Supabase session token for API calls.
 */
export function useSessionToken() {
  const getSessionToken = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()
    return session?.access_token ?? null
  }, [])

  return getSessionToken
}
