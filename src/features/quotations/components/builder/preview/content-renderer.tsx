import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ContentRendererProps {
  content: string
  className?: string
  fallback?: ReactNode
  size?: 'sm' | 'base' | 'lg'
}

export function ContentRenderer({
  content,
  className,
  fallback,
  size = 'base',
}: ContentRendererProps): ReactNode {
  const defaultFallback = (
    <div className='text-base text-muted-foreground'>
      <p>Content will appear here...</p>
    </div>
  )

  if (!content) return fallback ?? defaultFallback

  const spacingClass =
    size === 'sm'
      ? 'mb-1 last:mb-0'
      : size === 'lg'
        ? 'mb-4 last:mb-0 text-lg'
        : 'mb-2 last:mb-0'

  return (
    <div
      className={cn(
        'prose prose-sm max-w-none prose-blockquote:border-primary prose-blockquote:not-italic prose-strong:font-bold prose-code:bg-muted/50',
        className
      )}
    >
      <div
        className={spacingClass}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  )
}

export function StructuredContentRenderer({
  content,
  className,
  fallback,
  size = 'base',
}: ContentRendererProps): ReactNode {
  const defaultFallback = (
    <div className='text-base text-muted-foreground'>
      <p>Content coming soon...</p>
    </div>
  )

  if (!content) return fallback ?? defaultFallback

  const spacingClass =
    size === 'sm'
      ? 'mb-1 last:mb-0'
      : size === 'lg'
        ? 'mb-4 last:mb-0 text-lg'
        : 'mb-2 last:mb-0'

  return (
    <div
      className={cn(
        'prose prose-sm max-w-none prose-blockquote:border-primary prose-blockquote:not-italic prose-strong:font-bold prose-code:bg-muted/50',
        className
      )}
    >
      <div
        className={spacingClass}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  )
}
