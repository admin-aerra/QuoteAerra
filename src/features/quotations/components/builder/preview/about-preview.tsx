import { useBuilderStore } from '../use-builder-store'
import type { ProposalSection } from '../types'
import { getHtmlFromSlateJson } from '../editors/slate-utils'
import { replaceVariables } from './utils'

export function AboutPreview({ section }: { section: ProposalSection }) {
  const { document } = useBuilderStore()
  const data = section.data as { content: string }

  const htmlContent = replaceVariables(
    getHtmlFromSlateJson(data.content),
    document!
  )

  return (
    <div className='p-[calc(var(--p-spacing)*2.5px)]'>
      <h2
        className='mb-12 border-b pb-8 font-(family-name:--p-heading-font) text-5xl font-black tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        {section.label}
      </h2>
      <div
        className='prose prose-slate max-w-none font-(family-name:--p-body-font) text-xl leading-[1.8] text-muted-foreground'
        dangerouslySetInnerHTML={{
          __html: htmlContent || '<p>Share your story here...</p>',
        }}
      />
    </div>
  )
}
