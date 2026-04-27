import { useMemo } from 'react'
import { CheckCircle2, Info, Calendar } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { ProposalSection, SectionData } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface TimelinePreviewProps {
  section: ProposalSection<'timeline'>
}

type TimelineData = SectionData['timeline']

export function TimelinePreview({ section }: TimelinePreviewProps) {
  const { document } = useBuilderStore()
  const data = section.data as TimelineData

  const themeStyles = useMemo(
    () =>
      ({
        '--p-primary': document?.theme.primaryColor,
        '--p-secondary': document?.theme.secondaryColor,
        '--p-heading-font': document?.theme.headingFont,
        '--p-body-font': document?.theme.bodyFont,
      }) as React.CSSProperties,
    [document?.theme]
  )

  if (!data.phases || data.phases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground italic border-2 border-dashed rounded-xl">
        <Calendar className="size-8 mb-2 opacity-20" />
        <p>No timeline phases configured yet.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-10" style={themeStyles}>
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2
          className="font-(family-name:--p-heading-font) text-3xl font-black tracking-tight"
          style={{ color: 'var(--p-primary)' }}
        >
          {section.label}
        </h2>
        <div className="h-1.5 w-20 rounded-full" style={{ backgroundColor: 'var(--p-primary)' }} />
      </div>

      {/* Gantt-lite Summary */}
      {data.config?.showGanttSummary && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Project Overview</h3>
          <div className="rounded-xl border bg-secondary/5 p-4 md:p-6">
            <div className="flex flex-col gap-3">
              {data.phases.map((phase, idx) => (
                <div key={phase.id} className="flex items-center gap-4">
                  <div className="w-24 md:w-32 shrink-0">
                    <span className="text-[10px] md:text-xs font-bold truncate block">{phase.title}</span>
                  </div>
                  <div className="grow h-6 bg-secondary/20 rounded-full overflow-hidden relative">
                    <div 
                      className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000"
                      style={{ 
                        backgroundColor: 'var(--p-primary)',
                        width: `${Math.max(15, (1 / data.phases.length) * (idx + 1) * 100)}%`,
                        opacity: 0.6 + (idx / data.phases.length) * 0.4
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-end px-3">
                      <span className="text-[9px] font-black uppercase text-foreground/60">{phase.duration}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Detailed Timeline Phases */}
      <div className="relative flex flex-col gap-12">
        {/* The Vertical "Wire" */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-muted/30" />

        {data.phases.map((phase, phaseIdx) => (
          <div key={phase.id} className="relative pl-10">
            {/* Phase Node */}
            <div 
              className="absolute left-0 top-0 size-6 rounded-full border-4 border-background flex items-center justify-center z-10"
              style={{ backgroundColor: 'var(--p-primary)' }}
            >
              <span className="text-[10px] font-bold text-white">{phaseIdx + 1}</span>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-(family-name:--p-heading-font) text-xl font-bold tracking-tight">
                    {phase.title}
                  </h3>
                  <Badge variant="secondary" className="h-5 text-[10px] font-bold uppercase tracking-wider">
                    {phase.duration}
                  </Badge>
                </div>
                {phase.description && (
                  <p className="font-(family-name:--p-body-font) text-sm text-muted-foreground leading-relaxed">
                    {phase.description}
                  </p>
                )}
              </div>

              {/* Milestones in this phase */}
              {phase.milestones && phase.milestones.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {phase.milestones.map((ms) => (
                    <Card key={ms.id} className="border-secondary/30 shadow-none bg-secondary/5">
                      <CardContent className="flex flex-col gap-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-primary" style={{ color: 'var(--p-primary)' }} />
                            <span className="font-bold text-sm tracking-tight">{ms.title}</span>
                          </div>
                          <Badge variant="outline" className="h-5 text-[9px] font-black shrink-0">
                            {ms.dateOffset}
                          </Badge>
                        </div>
                        {ms.description && (
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {ms.description}
                          </p>
                        )}
                        {ms.deliverables && ms.deliverables.length > 0 && (
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            {ms.deliverables.map((del, i) => (
                              <span key={i} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-background border text-muted-foreground uppercase">
                                {del}
                              </span>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Client Obligations & Assumptions */}
      {(data.clientObligations?.length > 0 || data.assumptions?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
          {data.clientObligations?.length > 0 && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Client Roles & Responsibilities</h3>
              <div className="flex flex-col gap-3">
                {data.clientObligations.map((ob) => (
                  <div key={ob.id} className="flex gap-3 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                    <Info className="size-4 text-blue-500 shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{ob.task}</span>
                        <span className="text-[10px] font-black text-blue-600 bg-blue-500/10 px-1.5 rounded">{ob.deadline}</span>
                      </div>
                      {ob.impactOfDelay && (
                        <p className="text-[11px] text-muted-foreground leading-tight italic">
                          Impact: {ob.impactOfDelay}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.assumptions?.length > 0 && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Timeline Assumptions</h3>
              <ul className="flex flex-col gap-2">
                {data.assumptions.map((as, i) => (
                  <li key={i} className="flex gap-2 text-sm text-muted-foreground leading-relaxed">
                    <span className="font-bold text-primary" style={{ color: 'var(--p-primary)' }}>•</span>
                    {as}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
