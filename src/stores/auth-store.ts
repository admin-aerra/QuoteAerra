import type { User } from '@supabase/supabase-js'
import { create } from 'zustand'
import { supabase } from '@/lib/supabase/client'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  signOut: () => Promise<void>
  reset: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  setUser: (user) =>
    set({ user, isAuthenticated: user !== null, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, isAuthenticated: false })
  },
  reset: () => set({ user: null, isLoading: false, isAuthenticated: false }),
}))

// --- Auth state listener ---
// This should be called once during app initialization (in main.tsx)
let unsubscribe: (() => void) | null = null

export function initAuthListener() {
  if (unsubscribe) return unsubscribe

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null
    useAuthStore.getState().setUser(user)
  })

  unsubscribe = () => subscription.unsubscribe()
  return unsubscribe
}
