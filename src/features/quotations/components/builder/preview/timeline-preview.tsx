import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'
import { StructuredContentRenderer } from './content-renderer'
import { replaceVariables } from './utils'

export function TimelinePreview({ section }: { section: ProposalSection }) {
  const { document } = useBuilderStore()
  const data = section.data as {
    milestones: Array<{ title: string; date: string; description: string }>
  }
  const spacingVariant =
    document?.theme.spacing === 'compact'
      ? 'sm'
      : document?.theme.spacing === 'spacious'
        ? 'lg'
        : 'base'

  const processedMilestones = data.milestones.map((milestone) => ({
    ...milestone,
    description: replaceVariables(milestone.description, document!),
  }))

  const displayMilestones =
    processedMilestones.length > 0 && processedMilestones[0].title !== ''
      ? processedMilestones
      : [
          {
            title: 'Discovery Phase',
            date: 'Week 1',
            description: 'Initial research and requirements gathering',
          },
          {
            title: 'Design Phase',
            date: 'Week 2-3',
            description: 'UI/UX design and prototyping',
          },
          {
            title: 'Development Phase',
            date: 'Week 4-6',
            description: 'Implementation and testing',
          },
          {
            title: 'Launch Phase',
            date: 'Week 7',
            description: 'Deployment and client training',
          },
        ]

  return (
    <div className='break-inside-avoid-page'>
      <h2
        className='mb-4 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Timeline
      </h2>
      <div className='space-y-3'>
        {displayMilestones.map((milestone, index) => (
          <div key={index} className='flex items-start gap-3'>
            <div
              className='flex shrink-0 flex-col items-center'
              style={{ color: 'var(--p-primary)' }}
            >
              <div className='flex size-6 items-center justify-center rounded-full border-2 text-xs font-bold'>
                {index + 1}
              </div>
              {index < displayMilestones.length - 1 && (
                <div
                  className='w-px grow bg-muted/30'
                  style={{ minHeight: '16px' }}
                />
              )}
            </div>
            <div className='flex grow flex-col pb-2'>
              <h3 className='font-(family-name:--p-heading-font) text-sm font-bold tracking-tight'>
                {milestone.title}
              </h3>
              <p className='mb-1 text-xs font-medium text-muted-foreground'>
                {milestone.date}
              </p>
              <div className='font-(family-name:--p-body-font) text-xs leading-relaxed text-muted-foreground'>
                <StructuredContentRenderer
                  content={milestone.description}
                  size={spacingVariant}
                  fallback={
                    <p className='italic opacity-60'>
                      Description coming soon...
                    </p>
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
