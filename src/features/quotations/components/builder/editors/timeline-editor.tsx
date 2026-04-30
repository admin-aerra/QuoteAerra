import * as React from 'react'
import { useState, useMemo, useCallback } from 'react'
import { Plus, Trash2, Calendar, Library, Clock, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardAction,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { IT_TIMELINE_TEMPLATES } from '@/features/quotations/data/timeline-templates'
import type { ProposalSection, SectionData } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface TimelineEditorProps {
  section: ProposalSection<'timeline'>
}

type TimelineData = SectionData['timeline']

const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const LIMITS = {
  phaseTitle: 50,
  milestoneTitle: 100,
  milestoneDate: 50,
  milestoneDescription: 200,
  clientTask: 100,
  clientDeadline: 50,
  clientImpact: 100,
  assumption: 200,
}

function CharCount({
  current,
  limit,
  isTextarea,
}: {
  current: number
  limit: number
  isTextarea?: boolean
}) {
  const isOver = current > limit
  return (
    <span
      className={cn(
        'pointer-events-none absolute text-[10px] font-bold tabular-nums',
        isTextarea ? 'right-2 bottom-2' : 'top-1/2 right-2 -translate-y-1/2',
        isOver ? 'text-destructive' : 'text-muted-foreground/60'
      )}
    >
      {current} / {limit}
    </span>
  )
}

interface PhaseHeaderProps {
  phase: TimelineData['phases'][number]
  onRename: (id: string, newName: string) => void
  onAddMilestone: (id: string) => void
  onDelete: (id: string) => void
}

function PhaseGroupHeader({
  phase,
  onRename,
  onAddMilestone,
}: PhaseHeaderProps) {
  const [localTitle, setLocalTitle] = useState(phase.title)

  const handleTitleBlur = () => {
    if (localTitle.trim() && localTitle !== phase.title) {
      onRename(phase.id, localTitle.trim())
    } else {
      setLocalTitle(phase.title)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
    if (e.key === 'Escape') {
      setLocalTitle(phase.title)
      e.currentTarget.blur()
    }
  }

  return (
    <div className='sticky top-0 z-20 flex items-center gap-3 bg-background/95 px-2 pt-1 pb-2 backdrop-blur-sm'>
      <div className='relative flex-1'>
        <Input
          value={localTitle}
          onChange={(e) => setLocalTitle(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={handleKeyDown}
          maxLength={LIMITS.phaseTitle}
          placeholder='Phase Title'
          className='max-w-md border-none bg-transparent pr-16 text-lg font-bold shadow-none focus-visible:ring-1'
        />
        <CharCount current={localTitle.length} limit={LIMITS.phaseTitle} />
      </div>
      <div className='flex items-center gap-2'>
        <Badge variant='outline' className='font-mono text-[10px] uppercase'>
          {phase.milestones.length} Milestone
        </Badge>
        <Button
          variant='ghost'
          size='sm'
          className='h-7 gap-1 text-[10px] font-bold'
          onClick={() => onAddMilestone(phase.id)}
        >
          <Plus className='size-3' />
          ADD M/S
        </Button>
      </div>
    </div>
  )
}

export function TimelineEditor({ section }: TimelineEditorProps) {
  const { document, updateSection } = useBuilderStore()
  const data = section.data as TimelineData
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)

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

  const updateTimeline = useCallback(
    (updates: Partial<TimelineData>) => {
      updateSection<'timeline'>(section.id, updates)
    },
    [section.id, updateSection]
  )

  // Template Handlers
  const applyTemplate = (templateId: string) => {
    const template = IT_TIMELINE_TEMPLATES.find((t) => t.id === templateId)
    if (!template) return

    updateTimeline({
      phases: [
        ...(data.phases || []),
        ...template.phases.map((phase) => ({
          id: crypto.randomUUID(),
          title: phase.title,
          startDate: '',
          endDate: '',
          description: phase.description,
          milestones: phase.milestones.map((ms) => ({
            id: crypto.randomUUID(),
            title: ms.title,
            startDate: '',
            endDate: '',
            description: ms.description,
            deliverables: ms.deliverables,
          })),
        })),
      ],
    })
    setIsTemplateDialogOpen(false)
  }

  // Phases & Milestones Handlers
  const hasPhasesWithMilestones = useMemo(() => {
    return (
      (data.phases?.filter((p) => p.milestones && p.milestones.length > 0)
        .length || 0) > 0
    )
  }, [data.phases])

  const addPhase = useCallback(() => {
    updateTimeline({
      phases: [
        ...(data.phases ?? []),
        {
          id: crypto.randomUUID(),
          title: 'New Phase',
          startDate: '',
          endDate: '',
          description: '',
          milestones: [],
        },
      ],
    })
  }, [data.phases, updateTimeline])

  const removePhase = useCallback(
    (id: string) => {
      updateTimeline({
        phases: data.phases?.filter((p) => p.id !== id),
      })
    },
    [data.phases, updateTimeline]
  )

  const updatePhase = useCallback(
    (id: string, updates: Partial<TimelineData['phases'][number]>) => {
      updateTimeline({
        phases: data.phases?.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      })
    },
    [data.phases, updateTimeline]
  )

  const addMilestone = useCallback(
    (phaseId: string) => {
      updateTimeline({
        phases: data.phases?.map((p) =>
          p.id === phaseId
            ? {
                ...p,
                milestones: [
                  ...p.milestones,
                  {
                    id: crypto.randomUUID(),
                    title: '',
                    startDate: '',
                    endDate: '',
                    description: '',
                    deliverables: [],
                  },
                ],
              }
            : p
        ),
      })
    },
    [data.phases, updateTimeline]
  )

  const removeMilestone = useCallback(
    (phaseId: string, milestoneId: string) => {
      const updatedPhases = (data.phases || [])
        .map((p) =>
          p.id === phaseId
            ? {
                ...p,
                milestones: p.milestones.filter((ms) => ms.id !== milestoneId),
              }
            : p
        )
        .filter((p) => p.milestones.length > 0)
      updateTimeline({ phases: updatedPhases })
    },
    [data.phases, updateTimeline]
  )

  const updateMilestone = useCallback(
    (
      phaseId: string,
      milestoneId: string,
      updates: Partial<TimelineData['phases'][number]['milestones'][number]>
    ) => {
      updateTimeline({
        phases: data.phases?.map((p) =>
          p.id === phaseId
            ? {
                ...p,
                milestones: p.milestones.map((ms) =>
                  ms.id === milestoneId ? { ...ms, ...updates } : ms
                ),
              }
            : p
        ),
      })
    },
    [data.phases, updateTimeline]
  )

  const calculateDuration = (
    startDate: string,
    endDate: string
  ): string | null => {
    if (!startDate || !endDate) return null
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const weeks = Math.floor(diffDays / 7)
    const days = diffDays % 7
    if (weeks === 0) return `${days}d`
    if (days === 0) return `${weeks}w`
    return `${weeks}w ${days}d`
  }

  // Client Obligations Handlers
  const addObligation = () => {
    updateTimeline({
      clientObligations: [
        ...(data.clientObligations ?? []),
        { id: crypto.randomUUID(), task: '', deadline: '', impactOfDelay: '' },
      ],
    })
  }

  const updateObligation = (
    id: string,
    updates: Partial<TimelineData['clientObligations'][number]>
  ) => {
    updateTimeline({
      clientObligations: data.clientObligations?.map((o) =>
        o.id === id ? { ...o, ...updates } : o
      ),
    })
  }

  const removeObligation = (id: string) => {
    updateTimeline({
      clientObligations: data.clientObligations?.filter((o) => o.id !== id),
    })
  }

  return (
    <div className='flex flex-col gap-6' style={themeStyles}>
      <div className='flex items-center justify-between'>
        <div className='flex flex-col gap-1'>
          <h3 className='text-sm font-bold tracking-widest text-muted-foreground uppercase'>
            Timeline Configuration
          </h3>
          <p className='text-[11px] text-muted-foreground'>
            Manage project stages, milestones, and client responsibilities.
          </p>
        </div>
        <Dialog
          open={isTemplateDialogOpen}
          onOpenChange={setIsTemplateDialogOpen}
        >
          <DialogTrigger asChild>
            <Button variant='outline' size='sm' className='h-8 font-bold'>
              <Library data-icon='inline-start' />
              Timeline Library
            </Button>
          </DialogTrigger>
          <DialogContent className='max-w-2xl'>
            <DialogHeader>
              <DialogTitle>Timeline Template Library</DialogTitle>
              <DialogDescription>
                Quickly add professional IT project phases to your timeline.
              </DialogDescription>
            </DialogHeader>
            <div className='grid gap-4 py-4'>
              {IT_TIMELINE_TEMPLATES.map((template) => (
                <div
                  key={template.id}
                  className='flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50'
                >
                  <div className='flex flex-col gap-1'>
                    <h4 className='font-bold'>{template.name}</h4>
                    <p className='text-xs text-muted-foreground'>
                      {template.description}
                    </p>
                  </div>
                  <Button size='sm' onClick={() => applyTemplate(template.id)}>
                    Apply
                  </Button>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue='phases' className='w-full'>
        <TabsList className='grid w-full grid-cols-4'>
          <TabsTrigger value='phases' className='data-[state=active]:font-bold'>
            Phases
          </TabsTrigger>
          <TabsTrigger
            value='obligations'
            className='data-[state=active]:font-bold'
          >
            Client Roles
          </TabsTrigger>
          <TabsTrigger
            value='assumptions'
            className='data-[state=active]:font-bold'
          >
            Assumptions
          </TabsTrigger>
          <TabsTrigger
            value='settings'
            className='data-[state=active]:font-bold'
          >
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value='phases' className='mt-6'>
          <div className='flex flex-col gap-8'>
            <div className='flex max-h-[450px] flex-col gap-8 overflow-y-auto pr-2'>
              {data.phases
                ?.filter((p) => p.milestones && p.milestones.length > 0)
                .map((phase) => (
                  <div key={phase.id} className='flex flex-col gap-4'>
                    <PhaseGroupHeader
                      phase={phase}
                      onRename={(id, name) => updatePhase(id, { title: name })}
                      onAddMilestone={addMilestone}
                      onDelete={removePhase}
                    />
                    <div className='grid gap-4'>
                      {phase.milestones?.map((ms) => (
                        <Card
                          key={ms.id}
                          className='relative overflow-hidden py-0 shadow-none transition-all duration-200'
                        >
                          <CardContent className='p-4'>
                            <div className='grid gap-4'>
                              <div className='grid gap-2'>
                                <div className='flex items-start gap-2'>
                                  <div className='relative flex-1'>
                                    <Input
                                      value={ms.title}
                                      onChange={(e) =>
                                        updateMilestone(phase.id, ms.id, {
                                          title: e.target.value,
                                        })
                                      }
                                      maxLength={LIMITS.milestoneTitle}
                                      placeholder='Milestone title (e.g. Prototype Ready)'
                                      className='border-none bg-secondary/5 pr-16 font-bold shadow-none focus-visible:ring-1'
                                    />
                                    <CharCount
                                      current={ms.title.length}
                                      limit={LIMITS.milestoneTitle}
                                    />
                                  </div>
                                  <Button
                                    variant='ghost'
                                    size='icon'
                                    className='size-7 shrink-0 text-destructive hover:bg-destructive/10'
                                    onClick={() =>
                                      removeMilestone(phase.id, ms.id)
                                    }
                                  >
                                    <Trash2 className='size-4' />
                                  </Button>
                                </div>
                              </div>

                              <div className='flex w-full items-center justify-between gap-4'>
                                <div className='flex flex-1 space-y-1'>
                                  <div className='flex w-full items-center justify-between gap-2'>
                                    <DatePicker
                                      date={
                                        ms.startDate
                                          ? new Date(ms.startDate)
                                          : undefined
                                      }
                                      onSelect={(date) =>
                                        updateMilestone(phase.id, ms.id, {
                                          startDate: date
                                            ? formatLocalDate(date)
                                            : '',
                                        })
                                      }
                                      placeholder='Start Date'
                                      className='w-3/7 border-none bg-transparent pr-16 text-xs font-bold shadow-none'
                                    />
                                    <span className='text-muted-foreground'>
                                      -
                                    </span>
                                    <DatePicker
                                      date={
                                        ms.endDate
                                          ? new Date(ms.endDate)
                                          : undefined
                                      }
                                      onSelect={(date) =>
                                        updateMilestone(phase.id, ms.id, {
                                          endDate: date
                                            ? formatLocalDate(date)
                                            : '',
                                        })
                                      }
                                      placeholder='End Date'
                                      className='w-3/7 border-none bg-transparent pr-16 text-xs font-bold shadow-none'
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className='flex flex-col gap-2'>
                                <div className='relative'>
                                  <Textarea
                                    value={ms.description}
                                    onChange={(e) =>
                                      updateMilestone(phase.id, ms.id, {
                                        description: e.target.value,
                                      })
                                    }
                                    maxLength={LIMITS.milestoneDescription}
                                    placeholder='Describe the outcome of this milestone...'
                                    className='min-h-[80px] resize-none border-none bg-secondary/5 p-2 pr-16 text-xs shadow-none focus-visible:ring-1'
                                  />
                                  <CharCount
                                    current={(ms.description || '').length}
                                    limit={LIMITS.milestoneDescription}
                                    isTextarea
                                  />
                                </div>
                              </div>

                              {/* Milestone Duration - like Subtotal in Pricing */}

                              {calculateDuration(ms.startDate, ms.endDate) && (
                                <div className='flex items-center justify-between border-t border-muted/20 pt-3'>
                                  <div className='flex w-full items-center justify-end gap-2'>
                                    <span className='font-mono text-xs font-bold text-muted-foreground'>
                                      Milestone Duration
                                    </span>
                                    <span className='font-mono text-sm font-bold'>
                                      {calculateDuration(
                                        ms.startDate,
                                        ms.endDate
                                      )}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
            </div>

            {!hasPhasesWithMilestones && (
              <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-20'>
                <Calendar className='mb-4 size-10 opacity-10' />
                <h4 className='font-bold text-muted-foreground'>
                  No Phases Defined
                </h4>
                <p className='mb-8 max-w-xs text-center text-sm text-muted-foreground'>
                  Your project roadmap is currently empty. Use a template or
                  start from scratch.
                </p>
                <div className='flex items-center gap-4'>
                  <Button
                    onClick={addPhase}
                    variant='outline'
                    className='px-8 font-bold'
                  >
                    <Plus data-icon='inline-start' />
                    Create First Phase
                  </Button>
                </div>
              </div>
            )}

            <div className='flex flex-col gap-3'>
              <Button
                onClick={addPhase}
                className='h-12 w-full border-2 border-dashed font-bold'
                variant='outline'
              >
                <Plus className='mr-2 size-4' />
                CREATE NEW PHASE
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value='obligations' className='mt-6'>
          <div className='flex flex-col gap-6'>
            <div className='flex items-center justify-between'>
              <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                Client Obligations & Dependencies
              </Label>
              <Button
                variant='outline'
                size='sm'
                onClick={addObligation}
                className='h-9'
              >
                <Plus data-icon='inline-start' />
                Add Item
              </Button>
            </div>

            <div className='max-h-[500px] overflow-y-auto pr-2'>
              <div className='flex h-full flex-col gap-6'>
                {data.clientObligations?.map((ob, obIndex) => (
                  <Card
                    key={ob.id}
                    className='overflow-hidden border-secondary/50 py-0 shadow-none'
                  >
                    <CardHeader className='bg-blue-500/10 p-4'>
                      <div className='flex flex-1 items-center gap-4'>
                        <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500 text-sm font-black text-white shadow-sm'>
                          {obIndex + 1}
                        </div>
                        <div className='relative flex-1'>
                          <Input
                            value={ob.task}
                            onChange={(e) =>
                              updateObligation(ob.id, { task: e.target.value })
                            }
                            maxLength={LIMITS.clientTask}
                            placeholder='Action / Task (e.g. Provide API Documentation)'
                            className='border-none bg-transparent pr-16 text-lg font-bold shadow-none focus-visible:ring-0'
                          />
                          <CharCount
                            current={ob.task.length}
                            limit={LIMITS.clientTask}
                          />
                        </div>
                      </div>
                      <CardAction>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='text-destructive hover:bg-destructive/10'
                          onClick={() => removeObligation(ob.id)}
                        >
                          <Trash2 data-icon='inline-start' />
                        </Button>
                      </CardAction>
                    </CardHeader>
                    <CardContent className='p-4'>
                      <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                        <div className='space-y-1.5'>
                          <Label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                            Required By (Deadline)
                          </Label>
                          <div className='relative'>
                            <Calendar className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/50' />
                            <Input
                              value={ob.deadline}
                              onChange={(e) =>
                                updateObligation(ob.id, {
                                  deadline: e.target.value,
                                })
                              }
                              maxLength={LIMITS.clientDeadline}
                              placeholder='e.g. Day 3 of Phase 1'
                              className='h-10 border-none bg-secondary/5 pr-16 pl-10 shadow-none focus-visible:ring-1'
                            />
                            <CharCount
                              current={ob.deadline.length}
                              limit={LIMITS.clientDeadline}
                            />
                          </div>
                        </div>
                        <div className='space-y-1.5'>
                          <Label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                            Impact of Delay
                          </Label>
                          <div className='relative'>
                            <Input
                              value={ob.impactOfDelay}
                              onChange={(e) =>
                                updateObligation(ob.id, {
                                  impactOfDelay: e.target.value,
                                })
                              }
                              maxLength={LIMITS.clientImpact}
                              placeholder='e.g. May postpone project start'
                              className='h-10 border-none bg-secondary/5 pr-16 text-xs text-blue-600 italic shadow-none focus-visible:ring-1'
                            />
                            <CharCount
                              current={ob.impactOfDelay.length}
                              limit={LIMITS.clientImpact}
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {(!data.clientObligations ||
              data.clientObligations.length === 0) && (
              <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-20'>
                <Plus className='mb-4 size-10 opacity-10' />
                <p className='text-sm text-muted-foreground italic'>
                  No obligations listed yet.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value='assumptions' className='mt-6'>
          <div className='flex flex-col gap-6'>
            <div className='flex items-center justify-between'>
              <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                Timeline Assumptions
              </Label>
              <Button
                variant='outline'
                size='sm'
                onClick={() =>
                  updateTimeline({
                    assumptions: [...(data.assumptions ?? []), ''],
                  })
                }
              >
                <Plus data-icon='inline-start' />
                Add Assumption
              </Button>
            </div>

            <div className='flex flex-col gap-3'>
              {data.assumptions?.map((as, i) => (
                <div key={i} className='space-y-1'>
                  <div className='group flex items-center gap-3'>
                    <div className='flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500'>
                      <Info className='size-4' />
                    </div>
                    <div className='relative flex-1'>
                      <Input
                        value={as}
                        onChange={(e) => {
                          const newAs = [...(data.assumptions ?? [])]
                          newAs[i] = e.target.value
                          updateTimeline({ assumptions: newAs })
                        }}
                        maxLength={LIMITS.assumption}
                        placeholder='Project dependency (e.g. Based on standard 5-day work week)'
                        className='flex-1 pr-16'
                      />
                      <CharCount
                        current={as.length}
                        limit={LIMITS.assumption}
                      />
                    </div>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-destructive hover:bg-destructive/10'
                      onClick={() =>
                        updateTimeline({
                          assumptions: data.assumptions?.filter(
                            (_, idx) => idx !== i
                          ),
                        })
                      }
                    >
                      <Trash2 data-icon='inline-start' />
                    </Button>
                  </div>
                </div>
              ))}

              {(!data.assumptions || data.assumptions.length === 0) && (
                <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-20'>
                  <Plus className='mb-4 size-10 opacity-10' />
                  <p className='text-sm text-muted-foreground italic'>
                    No assumptions listed yet.
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value='settings' className='mt-6'>
          <Card className='overflow-hidden border-secondary/50 shadow-sm'>
            <CardHeader className='border-b bg-secondary/10 p-6'>
              <CardTitle className='text-sm font-bold tracking-wider uppercase'>
                Visual & Logic Settings
              </CardTitle>
              <CardDescription className='text-xs'>
                Customize how your project timeline is calculated and displayed.
              </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-0 p-0'>
              <div className='flex items-center justify-between gap-10 p-8 transition-colors hover:bg-muted/10'>
                <div className='flex max-w-md flex-1 flex-col gap-1.5'>
                  <Label className='flex items-center gap-2 text-sm font-bold'>
                    <Clock className='size-4 text-primary' />
                    Timeline Calculation Mode
                  </Label>
                  <p className='text-[11px] leading-relaxed text-muted-foreground italic'>
                    Choose <strong>Relative</strong> for generic project timing
                    (e.g., Week 1, Phase 2) or <strong>Absolute</strong> for
                    fixed calendar dates if the start date is confirmed.
                  </p>
                </div>
                <div className='flex shrink-0 rounded-xl border border-muted-foreground/10 bg-muted p-1'>
                  <Button
                    variant={
                      data.config?.mode === 'relative' ? 'secondary' : 'ghost'
                    }
                    size='sm'
                    className={cn(
                      'h-9 rounded-lg px-6 text-[11px] font-black tracking-widest transition-all',
                      data.config?.mode === 'relative' &&
                        'bg-background text-primary shadow-md ring-1 ring-black/5'
                    )}
                    onClick={() =>
                      updateTimeline({
                        config: { ...data.config, mode: 'relative' },
                      })
                    }
                  >
                    RELATIVE
                  </Button>
                  <Button
                    variant={
                      data.config?.mode === 'absolute' ? 'secondary' : 'ghost'
                    }
                    size='sm'
                    className={cn(
                      'h-9 rounded-lg px-6 text-[11px] font-black tracking-widest transition-all',
                      data.config?.mode === 'absolute' &&
                        'bg-background text-primary shadow-md ring-1 ring-black/5'
                    )}
                    onClick={() =>
                      updateTimeline({
                        config: { ...data.config, mode: 'absolute' },
                      })
                    }
                  >
                    ABSOLUTE
                  </Button>
                </div>
              </div>

              <Separator className='mx-8 opacity-50' />

              <div className='flex items-center justify-between gap-10 p-8 transition-colors hover:bg-muted/10'>
                <div className='flex max-w-md flex-1 flex-col gap-1.5'>
                  <Label className='flex items-center gap-2 text-sm font-bold'>
                    <Library className='size-4 text-primary' />
                    Executive Gantt Summary
                  </Label>
                  <p className='text-[11px] leading-relaxed text-muted-foreground italic'>
                    Display a high-level visual roadmap at the top of the
                    timeline section. Perfect for executive summaries and quick
                    visual reference.
                  </p>
                </div>
                <div className='flex items-center gap-3 rounded-2xl border border-primary/10 bg-primary/5 px-4 py-2.5 transition-all'>
                  <span
                    className={cn(
                      'text-[10px] font-black tracking-tighter uppercase',
                      data.config?.showGanttSummary
                        ? 'text-primary'
                        : 'text-muted-foreground/40'
                    )}
                  >
                    {data.config?.showGanttSummary ? 'ENABLED' : 'DISABLED'}
                  </span>
                  <Switch
                    checked={data.config?.showGanttSummary}
                    onCheckedChange={(checked) =>
                      updateTimeline({
                        config: { ...data.config, showGanttSummary: checked },
                      })
                    }
                    className='data-[state=checked]:bg-primary'
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
