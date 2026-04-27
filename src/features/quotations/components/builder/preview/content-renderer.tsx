import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ContentRendererProps {
  content: string
  className?: string
  fallback?: ReactNode
  size?: 'compact' | 'standard' | 'spacious'
}

export function ContentRenderer({
  content,
  className,
  fallback,
  size = 'compact',
}: ContentRendererProps): ReactNode {
  const defaultFallback = (
    <div className='text-base text-muted-foreground'>
      <p>Content will appear here...</p>
    </div>
  )

  if (!content) return fallback ?? defaultFallback

  return (
    <div
      className={cn(
        'prose max-w-none font-(family-name:--p-body-font) prose-p:leading-relaxed',
        size === 'compact' &&
          '-my-2 prose-sm prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-2.5',
        size === 'standard' &&
          '-my-1 prose-base prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-0.5',
        size === 'spacious' &&
          '-my-1.5 prose-lg prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-1',
        className
      )}
    >
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </div>
  )
}

export function StructuredContentRenderer({
  content,
  className,
  fallback,
  size = 'compact',
}: ContentRendererProps): ReactNode {
  const defaultFallback = (
    <div className='text-base text-muted-foreground'>
      <p>Content coming soon...</p>
    </div>
  )

  if (!content) return fallback ?? defaultFallback

  return (
    <div
      className={cn(
        'prose prose-sm max-w-none prose-blockquote:border-primary prose-blockquote:not-italic prose-strong:font-bold prose-code:bg-muted/50',
        className
      )}
    >
      <div
        className={cn(
          size === 'compact' && 'mb-1 last:mb-0',
          size === 'standard' && 'mb-2 last:mb-0',
          size === 'spacious' && 'mb-4 text-lg last:mb-0',
          className
        )}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  )
}
