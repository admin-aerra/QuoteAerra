import type { ProposalSection } from '../types'

export function ScopePreview({ section }: { section: ProposalSection }) {
  const data = section.data as { items: string[] }

  return (
    <div className='p-[calc(var(--p-spacing)*2.5px)]'>
      <h2
        className='mb-12 border-b pb-8 font-(family-name:--p-heading-font) text-5xl font-black tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Scope of Work
      </h2>
      <div className='grid gap-10'>
        {(data.items.length > 0 && data.items[0] !== ''
          ? data.items
          : [
              'Strategic Planning & Discovery',
              'High-Fidelity Interface Design',
              'Scalable Technical Implementation',
              'Performance Optimization & Launch',
            ]
        ).map((item, index) => (
          <div key={index} className='group/item flex items-start gap-8'>
            <div
              className='mt-1.5 flex size-10 shrink-0 items-center justify-center rounded-xl text-lg font-black shadow-sm transition-all'
              style={{
                backgroundColor:
                  'rgba(var(--p-primary-rgb, 59, 130, 246), 0.1)',
                color: 'var(--p-primary)',
              }}
            >
              {index + 1}
            </div>
            <p className='font-(family-name:--p-body-font) text-2xl leading-relaxed font-medium tracking-tight text-muted-foreground'>
              {item}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
