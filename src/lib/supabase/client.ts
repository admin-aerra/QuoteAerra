// ========================================
// Supabase Client — Browser (client-side)
// ========================================
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    'Supabase credentials not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
  )
}

// Note: For full type safety, generate types from your live Supabase project:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_ID
// and update src/lib/supabase/database.types.ts with the output.
// For now, we use untyped client — feature hooks define local interfaces.
export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseAnonKey ?? 'placeholder-key'
)

// --- Auth helpers ---
export const signUp = async (email: string, password: string) => {
  return supabase.auth.signUp({ email, password })
}

export const signIn = async (email: string, password: string) => {
  return supabase.auth.signInWithPassword({ email, password })
}

export const signOut = async () => {
  return supabase.auth.signOut()
}

export const signInWithOtp = async (email: string) => {
  return supabase.auth.signInWithOtp({ email })
}

export const resetPassword = async (email: string) => {
  return supabase.auth.resetPasswordForEmail(email)
}

export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

export const onAuthStateChange = (
  callback: (event: string, session: unknown) => void
) => {
  return supabase.auth.onAuthStateChange(callback)
}

// --- RLS helper ---
export const withAuth = async <T>(
  queryFn: () => Promise<{ data: T | null; error: Error | null }>
) => {
  const user = await getCurrentUser()
  if (!user) {
    return { data: null as T | null, error: new Error('Unauthorized') }
  }
  return queryFn()
}
