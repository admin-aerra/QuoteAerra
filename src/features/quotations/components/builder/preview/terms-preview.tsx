import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'
import { ContentRenderer } from './content-renderer'
import { replaceVariables } from './utils'

export function TermsPreview({ section }: { section: ProposalSection }) {
  const { document } = useBuilderStore()
  const data = section.data as { content: string }

  const processedContent = document
    ? replaceVariables(data.content, document)
    : data.content
  const spacingVariant =
    document?.theme.spacing === 'compact'
      ? 'sm'
      : document?.theme.spacing === 'spacious'
        ? 'lg'
        : 'base'

  return (
    <div className='break-inside-avoid-page'>
      <h2
        className='mb-4 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Terms & Conditions
      </h2>
      <ContentRenderer
        content={processedContent}
        size={spacingVariant}
        fallback={
          <div className='rounded border border-dashed border-muted p-4 text-sm text-muted-foreground italic'>
            <p>Terms and conditions will be displayed here...</p>
            <p className='mt-2 text-xs opacity-60'>
              Data: {JSON.stringify(data).slice(0, 100)}
            </p>
          </div>
        }
      />
    </div>
  )
}
