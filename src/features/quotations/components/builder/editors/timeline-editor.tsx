import { useState, useMemo } from 'react'
import { Plus, Trash2, Calendar, Library, Clock, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardAction,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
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

const LIMITS = {
  phaseTitle: 50,
  phaseDuration: 30,
  milestoneTitle: 100,
  milestoneOffset: 50,
  milestoneDescription: 200,
  clientTask: 100,
  clientDeadline: 50,
  clientImpact: 100,
  assumption: 200,
}

function CharCount({ current, limit }: { current: number; limit: number }) {
  const isOver = current > limit
  return (
    <span
      className={cn(
        'text-[10px] font-bold tabular-nums',
        isOver ? 'text-destructive' : 'text-muted-foreground/60'
      )}
    >
      {current} / {limit}
    </span>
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

  const updateTimeline = (updates: Partial<TimelineData>) => {
    updateSection<'timeline'>(section.id, updates)
  }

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
          duration: phase.duration,
          description: phase.description,
          milestones: phase.milestones.map((ms) => ({
            id: crypto.randomUUID(),
            title: ms.title,
            dateOffset: ms.dateOffset,
            description: ms.description,
            deliverables: ms.deliverables,
          })),
        })),
      ],
    })
    setIsTemplateDialogOpen(false)
  }

  // Phases & Milestones Handlers
  const addPhase = () => {
    updateTimeline({
      phases: [
        ...(data.phases ?? []),
        {
          id: crypto.randomUUID(),
          title: '',
          duration: '1 Week',
          description: '',
          milestones: [],
        },
      ],
    })
  }

  const removePhase = (id: string) => {
    updateTimeline({
      phases: data.phases?.filter((p) => p.id !== id),
    })
  }

  const updatePhase = (
    id: string,
    updates: Partial<TimelineData['phases'][number]>
  ) => {
    updateTimeline({
      phases: data.phases?.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })
  }

  const addMilestone = (phaseId: string) => {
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
                  dateOffset: '',
                  description: '',
                  deliverables: [],
                },
              ],
            }
          : p
      ),
    })
  }

  const removeMilestone = (phaseId: string, milestoneId: string) => {
    updateTimeline({
      phases: data.phases?.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              milestones: p.milestones.filter((ms) => ms.id !== milestoneId),
            }
          : p
      ),
    })
  }

  const updateMilestone = (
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
        <TabsList className='grid h-11 w-full grid-cols-4 bg-muted/50 p-1'>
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
          <div className='flex flex-col gap-6'>
            <div className='flex items-center justify-between'>
              <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                Project Phases & Milestones
              </Label>
              <Button
                variant='outline'
                size='sm'
                onClick={addPhase}
                className='h-9'
              >
                <Plus data-icon='inline-start' />
                Add Phase
              </Button>
            </div>

            <div className='max-h-[500px] overflow-y-auto pr-2'>
              <div className='flex h-full flex-col gap-6'>
                {data.phases?.map((phase, phaseIndex) => (
                  <Card
                    key={phase.id}
                    className='overflow-hidden border-secondary/50 py-0 shadow-none'
                  >
                    <CardHeader className='bg-secondary/10 p-4'>
                      <div className='flex flex-1 items-center gap-4'>
                        <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-black text-primary-foreground shadow-sm'>
                          {phaseIndex + 1}
                        </div>
                        <div className='flex flex-1 flex-col gap-1'>
                          <Input
                            value={phase.title}
                            onChange={(e) =>
                              updatePhase(phase.id, { title: e.target.value })
                            }
                            maxLength={LIMITS.phaseTitle}
                            placeholder='Phase Title (e.g. Discovery & Design)'
                            className='border-none bg-transparent p-0 text-lg font-bold shadow-none focus-visible:ring-0'
                          />
                          <div className='flex items-center gap-3'>
                            <div className='flex items-center gap-1.5 text-muted-foreground'>
                              <Clock className='size-3' />
                              <Input
                                value={phase.duration}
                                onChange={(e) =>
                                  updatePhase(phase.id, {
                                    duration: e.target.value,
                                  })
                                }
                                maxLength={LIMITS.phaseDuration}
                                placeholder='Duration (e.g. 2 Weeks)'
                                className='h-6 w-32 border-none bg-transparent p-0 text-[10px] font-bold shadow-none focus-visible:ring-0'
                              />
                            </div>
                            <CharCount
                              current={phase.title.length}
                              limit={LIMITS.phaseTitle}
                            />
                          </div>
                        </div>
                      </div>
                      <CardAction>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='text-destructive hover:bg-destructive/10'
                          onClick={() => removePhase(phase.id)}
                        >
                          <Trash2 data-icon='inline-start' />
                        </Button>
                      </CardAction>
                    </CardHeader>
                    <CardContent className='p-4'>
                      <div className='flex flex-col gap-6'>
                        <div className='space-y-1'>
                          <Label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                            Phase Description
                          </Label>
                          <Textarea
                            value={phase.description}
                            onChange={(e) =>
                              updatePhase(phase.id, {
                                description: e.target.value,
                              })
                            }
                            placeholder='Briefly describe the goals and activities of this phase...'
                            className='min-h-[80px] resize-none bg-secondary/5 text-sm shadow-none focus-visible:ring-1'
                          />
                        </div>

                        <div className='flex flex-col gap-4'>
                          {phase.milestones?.map((ms) => (
                            <div
                              key={ms.id}
                              className='group relative rounded-lg border bg-background/50 p-4 transition-all hover:border-primary/50'
                            >
                              <div className='flex items-start gap-3'>
                                <div className='flex flex-1 flex-col gap-3'>
                                  <div className='flex items-center gap-4'>
                                    <div className='flex-1 space-y-1'>
                                      <div className='flex items-center justify-between'>
                                        <Label className='text-[9px] font-black text-muted-foreground/60 uppercase'>
                                          Milestone Title
                                        </Label>
                                        <CharCount
                                          current={ms.title.length}
                                          limit={LIMITS.milestoneTitle}
                                        />
                                      </div>
                                      <Input
                                        value={ms.title}
                                        onChange={(e) =>
                                          updateMilestone(phase.id, ms.id, {
                                            title: e.target.value,
                                          })
                                        }
                                        maxLength={LIMITS.milestoneTitle}
                                        placeholder='Milestone title (e.g. Prototype Ready)'
                                        className='border-none bg-transparent p-0 text-base font-medium shadow-none focus-visible:ring-0'
                                      />
                                    </div>
                                    <div className='flex items-center gap-1.5 text-muted-foreground'>
                                      <Calendar className='size-3' />
                                      <Input
                                        value={ms.dateOffset}
                                        onChange={(e) =>
                                          updateMilestone(phase.id, ms.id, {
                                            dateOffset: e.target.value,
                                          })
                                        }
                                        maxLength={LIMITS.milestoneOffset}
                                        placeholder='Deadline/Offset'
                                        className='h-7 w-24 border-none bg-transparent p-0 text-xs font-medium shadow-none focus-visible:ring-0'
                                      />
                                    </div>
                                  </div>
                                  <div className='space-y-1'>
                                    <Label className='text-[9px] font-black text-muted-foreground/60 uppercase'>
                                      Significance / Description
                                    </Label>
                                    <Textarea
                                      value={ms.description}
                                      onChange={(e) =>
                                        updateMilestone(phase.id, ms.id, {
                                          description: e.target.value,
                                        })
                                      }
                                      maxLength={LIMITS.milestoneDescription}
                                      placeholder='Describe the outcome of this milestone...'
                                      className='min-h-[50px] resize-none border-none bg-secondary/5 p-2 text-xs shadow-none focus-visible:ring-1'
                                    />
                                    <div className='flex justify-end'>
                                      <CharCount
                                        current={(ms.description || '').length}
                                        limit={LIMITS.milestoneDescription}
                                      />
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  variant='ghost'
                                  size='icon'
                                  className='size-8 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive'
                                  onClick={() =>
                                    removeMilestone(phase.id, ms.id)
                                  }
                                >
                                  <Trash2 data-icon='inline-start' />
                                </Button>
                              </div>
                            </div>
                          ))}
                          <Button
                            variant='ghost'
                            size='sm'
                            className='w-full border-2 border-dashed border-secondary/50 py-6 text-muted-foreground hover:border-primary/50 hover:text-primary'
                            onClick={() => addMilestone(phase.id)}
                          >
                            <Plus data-icon='inline-start' />
                            Add Milestone to {phase.title || 'this Phase'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {(!data.phases || data.phases.length === 0) && (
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
                        <div className='flex flex-1 flex-col gap-1'>
                          <Input
                            value={ob.task}
                            onChange={(e) =>
                              updateObligation(ob.id, { task: e.target.value })
                            }
                            maxLength={LIMITS.clientTask}
                            placeholder='Action / Task (e.g. Provide API Documentation)'
                            className='border-none bg-transparent p-0 text-lg font-bold shadow-none focus-visible:ring-0'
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
                              className='h-10 border-none bg-secondary/5 pl-10 shadow-none focus-visible:ring-1'
                            />
                          </div>
                          <div className='flex justify-end'>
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
                          <Input
                            value={ob.impactOfDelay}
                            onChange={(e) =>
                              updateObligation(ob.id, {
                                impactOfDelay: e.target.value,
                              })
                            }
                            maxLength={LIMITS.clientImpact}
                            placeholder='e.g. May postpone project start'
                            className='h-10 border-none bg-secondary/5 text-xs text-blue-600 italic shadow-none focus-visible:ring-1'
                          />
                          <div className='flex justify-end'>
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
                <Info className='mb-4 size-10 opacity-10' />
                <h4 className='font-bold text-muted-foreground'>
                  No Obligations Defined
                </h4>
                <p className='mb-8 max-w-xs text-center text-sm text-muted-foreground'>
                  Clearly defining client roles helps mitigate project delays
                  and risks.
                </p>
                <div className='flex items-center gap-4'>
                  <Button
                    onClick={addObligation}
                    variant='outline'
                    className='px-8 font-bold'
                  >
                    <Plus data-icon='inline-start' />
                    Add First Item
                  </Button>
                </div>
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
                    <Input
                      value={as}
                      onChange={(e) => {
                        const newAs = [...(data.assumptions ?? [])]
                        newAs[i] = e.target.value
                        updateTimeline({ assumptions: newAs })
                      }}
                      maxLength={LIMITS.assumption}
                      placeholder='Project dependency (e.g. Based on standard 5-day work week)'
                      className='flex-1 border-none bg-secondary/5 shadow-none focus-visible:ring-1'
                    />
                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-destructive opacity-0 transition-opacity hover:bg-destructive/10 group-hover:opacity-100'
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
                  <div className='flex justify-end px-10'>
                    <CharCount current={as.length} limit={LIMITS.assumption} />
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
