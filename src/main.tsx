import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { AxiosError } from 'axios'
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { AuthSessionMissingError } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { initAuthListener, useAuthStore } from '@/stores/auth-store'
import { handleServerError } from '@/lib/handle-server-error'
import { supabase } from '@/lib/supabase/client'
import { DirectionProvider } from './context/direction-provider'
import { FontProvider } from './context/font-provider'
import { ThemeProvider } from './context/theme-provider'
import { SearchProvider } from './context/search-provider'
// Generated Routes
import { routeTree } from './routeTree.gen'
// Styles
import './styles/index.css'

// --- Error Tracking (Optional: Replace with Sentry or similar) ---
// To enable error tracking, uncomment and configure your DSN:
// import * as Sentry from '@sentry/react'
// Sentry.init({
//   dsn: import.meta.env.VITE_SENTRY_DSN,
//   environment: import.meta.env.MODE,
//   tracesSampleRate: import.meta.env.PROD ? 0.2 : 0,
// })

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // eslint-disable-next-line no-console
        if (import.meta.env.DEV) console.log({ failureCount, error })

        if (failureCount >= 0 && import.meta.env.DEV) return false
        if (failureCount > 3 && import.meta.env.PROD) return false

        // Don't retry auth-related errors
        if (error instanceof AuthSessionMissingError) return false

        return true
      },
      refetchOnWindowFocus: import.meta.env.PROD,
      staleTime: 10 * 1000, // 10s
    },
    mutations: {
      onError: (error) => {
        handleServerError(error)

        if (error instanceof AxiosError) {
          if (error.response?.status === 304) {
            toast.error('Content not modified!')
          }
        }
      },
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof AuthSessionMissingError) {
        toast.error('Session expired!')
        useAuthStore.getState().reset()
        const redirect = `${router.history.location.href}`
        router.navigate({ to: '/sign-in', search: { redirect } } as any)
      }

      // Check for HTTP error status codes (from Supabase REST responses)
      const status = (error as { status?: number })?.status
      if (status === 401) {
        toast.error('Session expired!')
        useAuthStore.getState().reset()
        const redirect = `${router.history.location.href}`
        router.navigate({ to: '/sign-in', search: { redirect } } as any)
      }
      if (status === 500) {
        toast.error('Internal Server Error!')
        if (import.meta.env.PROD) {
          router.navigate({ to: '/500' })
        }
      }
    },
  }),
})

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Initialize auth state listener and fetch initial session
async function initializeApp() {
  // Set up auth state change listener
  initAuthListener()

  // Fetch initial session to populate user data
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (session?.user) {
      useAuthStore.getState().setUser(session.user)
    } else {
      useAuthStore.getState().setUser(null)
    }
  } catch {
    // If session fetch fails, set auth state to not authenticated
    useAuthStore.getState().setUser(null)
  }
}

// Run initialization
initializeApp()

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <FontProvider>
            <DirectionProvider>
              <SearchProvider>
                <RouterProvider router={router} />
              </SearchProvider>
            </DirectionProvider>
          </FontProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  )
}
