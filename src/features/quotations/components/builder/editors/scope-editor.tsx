import { useState, useMemo } from 'react'
import { Plus, Trash2, Info, XCircle, Library } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardAction } from '@/components/ui/card'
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
import { RichTextEditor } from '@/components/tiptap-editor/rich-text-editor'
import {
  IT_SOW_TEMPLATES,
  DEFAULT_EXCLUSIONS,
} from '@/features/quotations/data/sow-templates'
import type { ProposalSection, SectionData } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface ScopeEditorProps {
  section: ProposalSection<'scope'>
}

type ScopeData = SectionData['scope']

const LIMITS = {
  summary: 900,
  categoryTitle: 50,
  task: 100,
  taskDescription: 200,
  deliverableItem: 100,
  deliverableFormat: 100,
  exclusion: 200,
  assumption: 200,
  acceptance: 500,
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

export function ScopeEditor({ section }: ScopeEditorProps) {
  const { document, updateSection } = useBuilderStore()
  const rawData = section.data
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)

  const spacing = document?.theme.spacing || 'standard'

  const contentClassName = useMemo(() => {
    return [
      'prose max-w-none font-(family-name:--p-body-font) prose-p:leading-relaxed',
      spacing === 'compact' &&
        '-my-2 prose-sm prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-2.5',
      spacing === 'standard' &&
        '-my-1 prose-base prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-0.5',
      spacing === 'spacious' &&
        '-my-1.5 prose-lg prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-1',
    ]
      .filter(Boolean)
      .join(' ')
  }, [spacing])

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

  // Migration: Handle legacy data and ensure structure
  const data = useMemo((): ScopeData => {
    const d = rawData as unknown as (ScopeData & { items?: string[] })
    if (d?.categories && Array.isArray(d.categories)) {
      return d as ScopeData
    }

    // Legacy or Empty Fallback
    const legacyItems = Array.isArray(d?.items) ? (d.items as string[]) : ['']

    return {
      summary: d?.summary || '',
      categories: [
        {
          id: crypto.randomUUID(),
          title: 'General Services',
          items: legacyItems.map((item: string) => ({
            id: crypto.randomUUID(),
            task: typeof item === 'string' ? item : '',
            description: '',
            isCrucial: false,
          })),
        },
      ],
      deliverables: Array.isArray(d?.deliverables) ? d.deliverables : [],
      exclusions: Array.isArray(d?.exclusions) ? d.exclusions : [],
      assumptions: Array.isArray(d?.assumptions) ? d.assumptions : [],
      acceptanceCriteria: d?.acceptanceCriteria || '',
    }
  }, [rawData])

  const updateScope = (updates: Partial<ScopeData>) => {
    updateSection<'scope'>(section.id, updates)
  }

  // Template Handlers
  const applyTemplate = (templateId: string) => {
    const template = IT_SOW_TEMPLATES.find((t) => t.id === templateId)
    if (!template) return

    updateScope({
      categories: [
        ...(data.categories || []),
        ...template.categories.map((cat) => ({
          id: crypto.randomUUID(),
          title: cat.title,
          items: cat.items.map((item) => ({
            id: crypto.randomUUID(),
            task: item.task,
            description: item.description,
            isCrucial: false,
          })),
        })),
      ],
      exclusions: Array.from(
        new Set([...(data.exclusions ?? []), ...template.exclusions])
      ),
      assumptions: Array.from(
        new Set([...(data.assumptions ?? []), ...template.assumptions])
      ),
    })
    setIsTemplateDialogOpen(false)
  }

  const applyDefaultExclusions = () => {
    updateScope({
      exclusions: Array.from(
        new Set([...(data.exclusions ?? []), ...DEFAULT_EXCLUSIONS])
      ),
    })
  }

  // Categories & Items handlers
  const addCategory = () => {
    updateScope({
      categories: [
        ...(data.categories ?? []),
        {
          id: crypto.randomUUID(),
          title: 'New Category',
          items: [
            {
              id: crypto.randomUUID(),
              task: '',
              description: '',
              isCrucial: false,
            },
          ],
        },
      ],
    })
  }

  const removeCategory = (id: string) => {
    updateScope({
      categories: data.categories?.filter((cat) => cat.id !== id),
    })
  }

  const updateCategory = (id: string, title: string) => {
    updateScope({
      categories: data.categories?.map((cat) =>
        cat.id === id ? { ...cat, title } : cat
      ),
    })
  }

  const addItem = (categoryId: string) => {
    updateScope({
      categories: data.categories?.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              items: [
                ...cat.items,
                {
                  id: crypto.randomUUID(),
                  task: '',
                  description: '',
                  isCrucial: false,
                },
              ],
            }
          : cat
      ),
    })
  }

  const removeItem = (categoryId: string, itemId: string) => {
    updateScope({
      categories: data.categories?.map((cat) =>
        cat.id === categoryId
          ? { ...cat, items: cat.items.filter((item) => item.id !== itemId) }
          : cat
      ),
    })
  }

  const updateItem = (
    categoryId: string,
    itemId: string,
    updates: Partial<ScopeData['categories'][number]['items'][number]>
  ) => {
    updateScope({
      categories: data.categories?.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              items: cat.items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item
              ),
            }
          : cat
      ),
    })
  }

  // Deliverables handlers
  const addDeliverable = () => {
    updateScope({
      deliverables: [
        ...(data.deliverables ?? []),
        { id: crypto.randomUUID(), item: '', format: '' },
      ],
    })
  }

  const updateDeliverable = (
    id: string,
    updates: Partial<ScopeData['deliverables'][number]>
  ) => {
    updateScope({
      deliverables: data.deliverables?.map((d) =>
        d.id === id ? { ...d, ...updates } : d
      ),
    })
  }

  const removeDeliverable = (id: string) => {
    updateScope({
      deliverables: data.deliverables?.filter((d) => d.id !== id),
    })
  }

  return (
    <div className='flex flex-col gap-6' style={themeStyles}>
      <div className='flex items-center justify-between'>
        <h3 className='text-sm font-bold tracking-widest text-muted-foreground uppercase'>
          Scope Configuration
        </h3>
        <Dialog
          open={isTemplateDialogOpen}
          onOpenChange={setIsTemplateDialogOpen}
        >
          <DialogTrigger asChild>
            <Button variant='outline' size='sm' className='h-8'>
              <Library data-icon='inline-start' />
              SOW Library
            </Button>
          </DialogTrigger>
          <DialogContent className='max-w-2xl'>
            <DialogHeader>
              <DialogTitle>SOW Template Library</DialogTitle>
              <DialogDescription>
                Quickly add professional IT service blocks to your proposal.
              </DialogDescription>
            </DialogHeader>
            <div className='grid gap-4 py-4'>
              {IT_SOW_TEMPLATES.map((template) => (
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

      <Tabs defaultValue='summary' className='w-full'>
        <TabsList className='grid w-full grid-cols-5'>
          <TabsTrigger value='summary'>Summary</TabsTrigger>
          <TabsTrigger value='services'>In-Scope</TabsTrigger>
          <TabsTrigger value='deliverables'>Deliverables</TabsTrigger>
          <TabsTrigger value='exclusions'>Exclusions</TabsTrigger>
          <TabsTrigger value='acceptance'>Acceptance</TabsTrigger>
        </TabsList>

        <TabsContent value='summary' className='mt-6'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-2'>
              <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                Executive Summary
              </Label>
              <RichTextEditor
                content={data.summary}
                onChange={(html) => updateScope({ summary: html })}
                placeholder='Provide a high-level overview of the project scope...'
                minHeight='420px'
                limit={LIMITS.summary}
                showFixedToolbar={true}
                contentClassName={contentClassName}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value='services' className='mt-6'>
          <div className='flex flex-col gap-6'>
            <div className='flex items-center justify-between'>
              <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                In-Scope Service Categories
              </Label>
              <Button variant='outline' size='sm' onClick={addCategory}>
                <Plus data-icon='inline-start' />
                Add Category
              </Button>
            </div>

            <div className='max-h-[465px] overflow-y-auto'>
              <div className='flex h-full flex-col gap-6'>
                {data.categories?.map((category) => (
                  <Card
                    key={category.id}
                    className='overflow-hidden border-secondary/50 py-0 shadow-none'
                  >
                    <CardHeader className='bg-secondary/10 p-4'>
                      <div className='flex flex-1 items-center gap-2'>
                        <div className='flex-1 space-y-1'>
                          <Input
                            value={category.title}
                            onChange={(e) =>
                              updateCategory(category.id, e.target.value)
                            }
                            maxLength={LIMITS.categoryTitle}
                            placeholder='Category Title (e.g. Frontend Development)'
                            className='max-w-md border-none bg-transparent text-lg font-bold shadow-none focus-visible:ring-0'
                          />
                          <div className='px-3'>
                            <CharCount
                              current={category.title.length}
                              limit={LIMITS.categoryTitle}
                            />
                          </div>
                        </div>
                      </div>
                      <CardAction>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='text-destructive hover:bg-destructive/10'
                          onClick={() => removeCategory(category.id)}
                        >
                          <Trash2 data-icon='inline-start' />
                        </Button>
                      </CardAction>
                    </CardHeader>
                    <CardContent className='p-4'>
                      <div className='flex flex-col gap-4'>
                        {category.items?.map((item) => (
                          <div
                            key={item.id}
                            className='group relative rounded-lg border bg-background/50 p-4 transition-all hover:border-primary/50'
                          >
                            <div className='flex items-start gap-3'>
                              <div className='flex flex-1 flex-col gap-3'>
                                <div className='flex items-center gap-4'>
                                  <div className='flex-1 space-y-1'>
                                    <Input
                                      value={item.task}
                                      onChange={(e) =>
                                        updateItem(category.id, item.id, {
                                          task: e.target.value,
                                        })
                                      }
                                      maxLength={LIMITS.task}
                                      placeholder='Task name (e.g. Responsive Landing Page)'
                                      className='border-none bg-transparent p-0 text-base font-medium shadow-none focus-visible:ring-0'
                                    />
                                    <CharCount
                                      current={item.task.length}
                                      limit={LIMITS.task}
                                    />
                                  </div>
                                  <div className='flex items-center gap-2'>
                                    <Label className='text-[10px] font-bold text-muted-foreground uppercase'>
                                      Crucial
                                    </Label>
                                    <Switch
                                      checked={item.isCrucial}
                                      onCheckedChange={(checked) =>
                                        updateItem(category.id, item.id, {
                                          isCrucial: checked,
                                        })
                                      }
                                    />
                                  </div>
                                </div>
                                <div className='space-y-1'>
                                  <Textarea
                                    value={item.description}
                                    onChange={(e) =>
                                      updateItem(category.id, item.id, {
                                        description: e.target.value,
                                      })
                                    }
                                    maxLength={LIMITS.taskDescription}
                                    placeholder='Detailed description of this task...'
                                    className='min-h-[80px] resize-none border-none bg-secondary/5 p-2 text-sm shadow-none focus-visible:ring-1'
                                  />
                                  <div className='flex justify-end'>
                                    <CharCount
                                      current={(item.description || '').length}
                                      limit={LIMITS.taskDescription}
                                    />
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant='ghost'
                                size='icon'
                                className='size-8 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive'
                                onClick={() => removeItem(category.id, item.id)}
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
                          onClick={() => addItem(category.id)}
                        >
                          <Plus data-icon='inline-start' />
                          Add Task to {category.title}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {(!data.categories || data.categories.length === 0) && (
              <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-20'>
                <Library className='mb-4 size-10 opacity-10' />
                <h4 className='font-bold text-muted-foreground'>
                  No Categories Defined
                </h4>
                <p className='mb-8 max-w-xs text-center text-sm text-muted-foreground'>
                  Your project scope is currently empty. Use a template or add
                  your own categories.
                </p>
                <div className='flex items-center gap-4'>
                  <Button
                    onClick={addCategory}
                    variant='outline'
                    className='px-8 font-bold'
                  >
                    <Plus data-icon='inline-start' />
                    Create First Category
                  </Button>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value='deliverables' className='mt-6'>
          <div className='flex flex-col gap-4'>
            <div className='flex items-center justify-between'>
              <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                Project Deliverables
              </Label>
              <Button variant='outline' size='sm' onClick={addDeliverable}>
                <Plus data-icon='inline-start' />
                Add Deliverable
              </Button>
            </div>

            <div className='max-h-[465px] overflow-y-auto'>
              <div className='grid gap-3'>
                {data.deliverables?.map((d) => (
                  <div
                    key={d.id}
                    className='flex items-center gap-3 rounded-lg border p-3'
                  >
                    <div className='grid flex-1 grid-cols-2 gap-3'>
                      <div className='space-y-1'>
                        <Input
                          value={d.item}
                          onChange={(e) =>
                            updateDeliverable(d.id, { item: e.target.value })
                          }
                          maxLength={LIMITS.deliverableItem}
                          placeholder='Deliverable name'
                        />
                        <CharCount
                          current={d.item.length}
                          limit={LIMITS.deliverableItem}
                        />
                      </div>
                      <div className='space-y-1'>
                        <Input
                          value={d.format}
                          onChange={(e) =>
                            updateDeliverable(d.id, { format: e.target.value })
                          }
                          maxLength={LIMITS.deliverableFormat}
                          placeholder='Format (e.g. PDF, Source Code)'
                        />
                        <CharCount
                          current={d.format.length}
                          limit={LIMITS.deliverableFormat}
                        />
                      </div>
                    </div>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-muted-foreground hover:text-destructive'
                      onClick={() => removeDeliverable(d.id)}
                    >
                      <Trash2 data-icon='inline-start' />
                    </Button>
                  </div>
                ))}
              </div>

              {(!data.deliverables || data.deliverables.length === 0) && (
                <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-20'>
                  <Plus className='mb-4 size-10 opacity-10' />
                  <p className='text-sm text-muted-foreground italic'>
                    No deliverables defined yet.
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value='exclusions' className='mt-6'>
          <div className='max-h-[520px] overflow-y-auto'>
            <div className='flex flex-col gap-8'>
              <div className='flex flex-col gap-4'>
                <div className='flex items-center justify-between'>
                  <Label className='text-xs font-bold tracking-wider text-destructive uppercase'>
                    Out-of-Scope (Exclusions)
                  </Label>
                  <div className='flex gap-2'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={applyDefaultExclusions}
                    >
                      Apply Defaults
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        updateScope({
                          exclusions: [...(data.exclusions ?? []), ''],
                        })
                      }
                    >
                      <Plus data-icon='inline-start' />
                      Add Exclusion
                    </Button>
                  </div>
                </div>
                <div className='flex flex-col gap-2'>
                  {data.exclusions?.map((ex, i) => (
                    <div key={i} className='space-y-1'>
                      <div className='flex items-center gap-2'>
                        <div className='flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
                          <XCircle className='size-4' />
                        </div>
                        <Input
                          value={ex}
                          onChange={(e) => {
                            const newEx = [...(data.exclusions ?? [])]
                            newEx[i] = e.target.value
                            updateScope({ exclusions: newEx })
                          }}
                          maxLength={LIMITS.exclusion}
                          placeholder='What is NOT included in this project?'
                          className='flex-1'
                        />
                        <Button
                          variant='ghost'
                          size='icon'
                          className='text-destructive hover:bg-destructive/10'
                          onClick={() =>
                            updateScope({
                              exclusions: data.exclusions?.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                        >
                          <Trash2 data-icon='inline-start' />
                        </Button>
                      </div>
                      <div className='flex justify-end px-12'>
                        <CharCount
                          current={ex.length}
                          limit={LIMITS.exclusion}
                        />
                      </div>
                    </div>
                  ))}

                  {(!data.exclusions || data.exclusions.length === 0) && (
                    <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-10'>
                      <XCircle className='mb-2 size-8 opacity-10' />
                      <p className='text-xs text-muted-foreground italic'>
                        No exclusions listed yet.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div className='flex flex-col gap-4'>
                <div className='flex items-center justify-between'>
                  <Label className='text-xs font-bold tracking-wider text-blue-500 uppercase'>
                    Assumptions & Dependencies
                  </Label>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      updateScope({
                        assumptions: [...(data.assumptions ?? []), ''],
                      })
                    }
                  >
                    <Plus data-icon='inline-start' />
                    Add Assumption
                  </Button>
                </div>
                <div className='flex flex-col gap-2'>
                  {data.assumptions?.map((as, i) => (
                    <div key={i} className='space-y-1'>
                      <div className='flex items-center gap-2'>
                        <div className='flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500'>
                          <Info className='size-4' />
                        </div>
                        <Input
                          value={as}
                          onChange={(e) => {
                            const newAs = [...(data.assumptions ?? [])]
                            newAs[i] = e.target.value
                            updateScope({ assumptions: newAs })
                          }}
                          maxLength={LIMITS.assumption}
                          placeholder='Project dependency (e.g. Client to provide API access)'
                          className='flex-1'
                        />
                        <Button
                          variant='ghost'
                          size='icon'
                          className='text-destructive hover:bg-destructive/10'
                          onClick={() =>
                            updateScope({
                              assumptions: data.assumptions?.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                        >
                          <Trash2 data-icon='inline-start' />
                        </Button>
                      </div>
                      <div className='flex justify-end px-12'>
                        <CharCount
                          current={as.length}
                          limit={LIMITS.assumption}
                        />
                      </div>
                    </div>
                  ))}

                  {(!data.assumptions || data.assumptions.length === 0) && (
                    <div className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 py-10'>
                      <Info className='mb-2 size-8 opacity-10' />
                      <p className='text-xs text-muted-foreground italic'>
                        No assumptions listed yet.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value='acceptance' className='mt-6'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-2'>
              <div className='flex items-center gap-2 text-green-600'>
                <Label className='text-xs font-bold tracking-wider uppercase'>
                  Acceptance Criteria
                </Label>
              </div>
              <RichTextEditor
                content={data.acceptanceCriteria}
                onChange={(html) => updateScope({ acceptanceCriteria: html })}
                placeholder='Define how both parties agree the work is "done"...'
                minHeight='420px'
                limit={LIMITS.acceptance}
                showFixedToolbar={true}
                contentClassName={contentClassName}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
