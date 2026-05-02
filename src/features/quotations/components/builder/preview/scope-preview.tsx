import { CheckCircle2, Info, XCircle } from 'lucide-react'
import type { ProposalSection } from '../types'
import { ContentRenderer } from './content-renderer'

export function ScopePreview({ section }: { section: ProposalSection }) {
  if (section.type !== 'scope') return null
  const data = section.data as ProposalSection<'scope'>['data']

  // Legacy Fallback
  interface LegacyScopeData {
    items: string[]
  }

  if ('items' in data && !('categories' in data)) {
    const legacyData = data as unknown as LegacyScopeData
    const items =
      legacyData &&
      legacyData.items &&
      legacyData.items.length > 0 &&
      legacyData.items[0] !== ''
        ? legacyData.items
        : [
            'Strategic Planning & Discovery',
            'High-Fidelity Interface Design',
            'Scalable Technical Implementation',
            'Performance Optimization & Launch',
          ]

    return (
      <div className='flex flex-col gap-4'>
        <h2
          className='border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
          style={{ color: 'var(--p-primary)' }}
        >
          Scope of Work
        </h2>
        <div className='grid gap-3'>
          {items.map((item, index) => (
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

  // Enhanced Structure Rendering
  const enhancedData = data as ProposalSection<'scope'>['data']

  return (
    <div className='flex flex-col gap-8'>
      <h2
        className='border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-2xl font-bold tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        Scope of Work
      </h2>

      {/* Executive Summary */}
      {enhancedData.summary && (
        <div className='flex flex-col gap-3'>
          <h3 className='text-xs font-black tracking-widest text-muted-foreground/60 uppercase'>
            Executive Summary
          </h3>
          <ContentRenderer content={enhancedData.summary} />
        </div>
      )}

      {/* In-Scope Services */}
      <div className='flex flex-col gap-6'>
        <h3 className='border-b border-muted/20 pb-2 text-xs font-black tracking-widest text-muted-foreground/60 uppercase'>
          In-Scope Services
        </h3>
        {enhancedData.categories?.map((category) => (
          <div key={category.id} className='flex flex-col gap-4'>
            <h4
              className='font-(family-name:--p-heading-font) text-lg font-bold'
              style={{ color: 'var(--p-primary)' }}
            >
              {category.title}
            </h4>
            <div className='grid gap-4'>
              {category.items?.map((item, index) => (
                <div key={item.id} className='flex items-start gap-4'>
                  <div className='mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary'>
                    {index + 1}
                  </div>
                  <div className='flex flex-col gap-1.5'>
                    <p className='font-(family-name:--p-body-font) text-sm leading-tight font-bold'>
                      {item.task}
                    </p>
                    {item.description && (
                      <p className='text-xs leading-relaxed text-muted-foreground'>
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Deliverables */}
      {enhancedData.deliverables && enhancedData.deliverables.length > 0 && (
        <div className='flex flex-col gap-4 rounded-xl bg-muted/30 p-6'>
          <h3 className='text-xs font-black tracking-widest text-muted-foreground/60 uppercase'>
            Project Deliverables
          </h3>
          <div className='grid gap-3 sm:grid-cols-2'>
            {enhancedData.deliverables.map((d) => (
              <div
                key={d.id}
                className='flex items-center gap-3 rounded-lg border bg-background p-3'
              >
                <div className='size-2 rounded-full bg-primary' />
                <div className='flex-1'>
                  <p className='text-sm font-bold'>{d.item}</p>
                  <p className='text-[10px] font-bold tracking-tight text-muted-foreground uppercase'>
                    {d.format}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Exclusions & Assumptions */}
      {((enhancedData.exclusions && enhancedData.exclusions.length > 0) ||
        (enhancedData.assumptions && enhancedData.assumptions.length > 0)) && (
        <div className='grid gap-6 sm:grid-cols-2'>
          {enhancedData.exclusions && enhancedData.exclusions.length > 0 && (
            <div className='flex flex-col gap-3'>
              <h3 className='flex items-center gap-2 text-xs font-black tracking-widest text-destructive uppercase'>
                <XCircle className='size-3' />
                Out-of-Scope
              </h3>
              <ul className='flex flex-col gap-2'>
                {enhancedData.exclusions.map((ex, i) => (
                  <li
                    key={i}
                    className='flex items-start gap-2 text-xs text-muted-foreground'
                  >
                    <span className='mt-1.5 size-1 shrink-0 rounded-full bg-destructive/40' />
                    {ex}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {enhancedData.assumptions && enhancedData.assumptions.length > 0 && (
            <div className='flex flex-col gap-3'>
              <h3 className='flex items-center gap-2 text-xs font-black tracking-widest text-blue-500 uppercase'>
                <Info className='size-3' />
                Assumptions
              </h3>
              <ul className='flex flex-col gap-2'>
                {enhancedData.assumptions.map((as, i) => (
                  <li
                    key={i}
                    className='flex items-start gap-2 text-xs text-muted-foreground'
                  >
                    <span className='mt-1.5 size-1 shrink-0 rounded-full bg-blue-400/40' />
                    {as}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Acceptance Criteria */}
      {enhancedData.acceptanceCriteria && (
        <div className='flex flex-col gap-3 border-t border-muted/20 pt-6'>
          <h3 className='flex items-center gap-2 text-xs font-black tracking-widest text-green-600 uppercase'>
            <CheckCircle2 className='size-3' />
            Acceptance Criteria
          </h3>
          <ContentRenderer content={enhancedData.acceptanceCriteria} />
        </div>
      )}
    </div>
  )
}
