import type { ProposalSection } from '../types'

export function ScopePreview({ section }: { section: ProposalSection }) {
  const data = section.data as { items: string[] }

  const displayItems =
    data.items.length > 0 && data.items[0] !== ''
      ? data.items
      : [
          'Strategic Planning & Discovery',
          'High-Fidelity Interface Design',
          'Scalable Technical Implementation',
          'Performance Optimization & Launch',
        ]

  return (
    <div className='break-inside-avoid-page'>
      <h2
        className='mb-4 border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Scope of Work
      </h2>
      <div className='grid gap-3'>
        {displayItems.map((item, index) => (
          <div key={index} className='group/item flex items-start gap-3'>
            <div
              className='mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold shadow-sm'
              style={{
                backgroundColor: 'var(--p-primary)',
                color: 'white',
              }}
            >
              {index + 1}
            </div>
            <p className='font-(family-name:--p-body-font) text-sm leading-relaxed font-medium tracking-tight text-foreground'>
              {item}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
