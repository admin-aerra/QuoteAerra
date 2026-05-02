import { AxiosError } from 'axios'
import { toast } from 'sonner'

/**
 * Centrally handles server errors from both Axios and Supabase.
 * Displays a toast notification with the most relevant error message.
 */
export function handleServerError(error: unknown, prefix?: string) {
  // eslint-disable-next-line no-console
  console.error('[Server Error]:', error)

  let message = 'An unexpected error occurred. Please try again.'

  if (error instanceof AxiosError) {
    // Handle Axios/HTTP errors
    if (error.response?.status === 304) {
      message = 'Content not modified.'
    } else {
      message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message
    }
  } else if (error && typeof error === 'object' && 'message' in error) {
    // Handle Supabase/Generic object errors
    message = (error as { message: string }).message
  } else if (typeof error === 'string') {
    // Handle string errors
    message = error
  }

  const finalMessage = prefix ? `${prefix}: ${message}` : message
  toast.error(finalMessage)
}
