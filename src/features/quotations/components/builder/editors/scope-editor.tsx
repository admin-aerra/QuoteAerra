import { useState, useMemo, useCallback } from 'react'
import { Plus, Trash2, Info, XCircle, Library } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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

interface ScopeCategoryHeaderProps {
  category: ScopeData['categories'][number]
  onRename: (id: string, newName: string) => void
  onAddItem: (id: string) => void
  onDelete: (id: string) => void
}

function ScopeCategoryHeader({
  category,
  onRename,
  onAddItem,
}: ScopeCategoryHeaderProps) {
  const [localTitle, setLocalTitle] = useState(category.title)

  const handleBlur = () => {
    if (localTitle.trim() && localTitle !== category.title) {
      onRename(category.id, localTitle.trim())
    } else {
      setLocalTitle(category.title)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
    if (e.key === 'Escape') {
      setLocalTitle(category.title)
      e.currentTarget.blur()
    }
  }

  return (
    <div className='sticky top-0 z-20 flex items-baseline gap-3 bg-background/95 px-2 pt-1 pb-2 backdrop-blur-sm'>
      <div className='relative flex-1'>
        <Input
          value={localTitle}
          onChange={(e) => setLocalTitle(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          maxLength={LIMITS.categoryTitle}
          placeholder='Category Title'
          className='max-w-md border-none bg-transparent pr-16 text-lg font-bold shadow-none focus-visible:ring-1'
        />
        <CharCount current={localTitle.length} limit={LIMITS.categoryTitle} />
      </div>
      <div className='flex items-center gap-2'>
        <Badge variant='outline' className='font-mono text-[10px]'>
          {category.items.length} ITEMS
        </Badge>
        <Button
          variant='ghost'
          size='sm'
          className='h-7 gap-1 text-[10px] font-bold'
          onClick={() => onAddItem(category.id)}
        >
          <Plus className='size-3' />
          ADD TASK
        </Button>
      </div>
    </div>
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
    const d = rawData as unknown as ScopeData & { items?: string[] }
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

  const hasCategoriesWithItems = useMemo(() => {
    return (
      (data.categories?.filter((cat) => cat.items && cat.items.length > 0)
        .length || 0) > 0
    )
  }, [data.categories])

  const updateScope = useCallback(
    (updates: Partial<ScopeData>) => {
      updateSection<'scope'>(section.id, updates)
    },
    [updateSection, section.id]
  )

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
  const addCategory = useCallback(() => {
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
  }, [data.categories, updateScope])

  const removeCategory = useCallback(
    (id: string) => {
      updateScope({
        categories: data.categories?.filter((cat) => cat.id !== id),
      })
    },
    [data.categories, updateScope]
  )

  const updateCategory = useCallback(
    (id: string, title: string) => {
      updateScope({
        categories: data.categories?.map((cat) =>
          cat.id === id ? { ...cat, title } : cat
        ),
      })
    },
    [data.categories, updateScope]
  )

  const addItem = useCallback(
    (categoryId: string) => {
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
    },
    [data.categories, updateScope]
  )

  const removeItem = useCallback(
    (categoryId: string, itemId: string) => {
      const updatedCategories = (data.categories || [])
        .map((cat) =>
          cat.id === categoryId
            ? { ...cat, items: cat.items.filter((item) => item.id !== itemId) }
            : cat
        )
        .filter((cat) => cat.items.length > 0)
      updateScope({ categories: updatedCategories })
    },
    [data.categories, updateScope]
  )

  const updateItem = useCallback(
    (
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
    },
    [data.categories, updateScope]
  )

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
          <div className='flex flex-col gap-8'>
            <div className='flex max-h-[450px] flex-col gap-8 overflow-y-auto pr-2'>
              {data.categories
                ?.filter((cat) => cat.items && cat.items.length > 0)
                .map((category) => (
                  <div key={category.id} className='flex flex-col gap-4'>
                    <ScopeCategoryHeader
                      category={category}
                      onRename={updateCategory}
                      onAddItem={addItem}
                      onDelete={removeCategory}
                    />
                    <div className='grid gap-4'>
                      {category.items?.map((item) => (
                        <Card
                          key={item.id}
                          className='relative overflow-hidden py-0 shadow-none transition-all duration-200'
                        >
                          <CardContent className='p-4'>
                            <div className='grid gap-4'>
                              <div className='grid gap-2'>
                                <div className='flex items-start gap-2'>
                                  <div className='relative flex-1'>
                                    <Input
                                      value={item.task}
                                      onChange={(e) =>
                                        updateItem(category.id, item.id, {
                                          task: e.target.value,
                                        })
                                      }
                                      maxLength={LIMITS.task}
                                      placeholder='Task name (e.g. Responsive Landing Page)'
                                      className='border-none bg-secondary/5 pr-16 font-bold shadow-none focus-visible:ring-1'
                                    />
                                    <CharCount
                                      current={item.task.length}
                                      limit={LIMITS.task}
                                    />
                                  </div>
                                  <Button
                                    variant='ghost'
                                    size='icon'
                                    className='size-7 shrink-0 text-destructive hover:bg-destructive/10'
                                    onClick={() =>
                                      removeItem(category.id, item.id)
                                    }
                                  >
                                    <Trash2 className='size-4' />
                                  </Button>
                                </div>
                              </div>

                              <div className='flex flex-col gap-2'>
                                <div className='relative'>
                                  <Textarea
                                    value={item.description}
                                    onChange={(e) =>
                                      updateItem(category.id, item.id, {
                                        description: e.target.value,
                                      })
                                    }
                                    maxLength={LIMITS.taskDescription}
                                    placeholder='Detailed description of this task...'
                                    className='min-h-[80px] resize-none border-none bg-secondary/5 p-2 pr-16 text-sm shadow-none focus-visible:ring-1'
                                  />
                                  <CharCount
                                    current={(item.description || '').length}
                                    limit={LIMITS.taskDescription}
                                    isTextarea
                                  />
                                </div>
                              </div>

                              <div className='flex items-center justify-between border-t border-muted/20 pt-3'>
                                <div className='flex items-center space-x-3'>
                                  <Switch
                                    id={`crucial-${item.id}`}
                                    checked={item.isCrucial}
                                    onCheckedChange={(checked) =>
                                      updateItem(category.id, item.id, {
                                        isCrucial: checked,
                                      })
                                    }
                                  />
                                  <div className='flex flex-col'>
                                    <Label
                                      htmlFor={`crucial-${item.id}`}
                                      className='cursor-pointer text-xs font-bold tracking-wider uppercase'
                                    >
                                      Mark as Crucial
                                    </Label>
                                    <span className='text-[9px] text-muted-foreground'>
                                      Highlights key deliverables
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
            </div>

            {!hasCategoriesWithItems && (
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

            <div className='flex flex-col gap-3'>
              <Button
                onClick={addCategory}
                className='h-12 w-full border-2 border-dashed font-bold'
                variant='outline'
              >
                <Plus className='mr-2 size-4' />
                CREATE NEW CATEGORY
              </Button>
            </div>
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
              <div className='grid grid-cols-1 gap-3'>
                {data.deliverables?.map((d) => (
                  <div
                    key={d.id}
                    className='flex items-start gap-3 rounded-lg border p-3'
                  >
                    <div className='grid flex-1 grid-cols-1 gap-3'>
                      <div className='relative'>
                        <Input
                          value={d.item}
                          onChange={(e) =>
                            updateDeliverable(d.id, { item: e.target.value })
                          }
                          maxLength={LIMITS.deliverableItem}
                          placeholder='Deliverable name'
                          className='border-none bg-secondary/5 pr-16 font-normal shadow-none focus-visible:ring-1'
                        />
                        <CharCount
                          current={d.item.length}
                          limit={LIMITS.deliverableItem}
                        />
                      </div>
                      <div className='relative'>
                        <Input
                          value={d.format}
                          onChange={(e) =>
                            updateDeliverable(d.id, { format: e.target.value })
                          }
                          maxLength={LIMITS.deliverableFormat}
                          className='border-none bg-secondary/5 pr-16 font-normal shadow-none focus-visible:ring-1'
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
                      className='size-7 shrink-0 text-destructive hover:bg-destructive/10'
                      onClick={() => removeDeliverable(d.id)}
                    >
                      <Trash2 className='size-4' />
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
                        <div className='relative flex-1'>
                          <Input
                            value={ex}
                            onChange={(e) => {
                              const newEx = [...(data.exclusions ?? [])]
                              newEx[i] = e.target.value
                              updateScope({ exclusions: newEx })
                            }}
                            maxLength={LIMITS.exclusion}
                            placeholder='What is NOT included in this project?'
                            className='border-none bg-secondary/5 pr-16 font-normal shadow-none focus-visible:ring-1'
                          />
                          <CharCount
                            current={ex.length}
                            limit={LIMITS.exclusion}
                          />
                        </div>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='size-7 shrink-0 text-destructive hover:bg-destructive/10'
                          onClick={() =>
                            updateScope({
                              exclusions: data.exclusions?.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                        >
                          <Trash2 className='size-4' />
                        </Button>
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
                        <div className='relative flex-1'>
                          <Input
                            value={as}
                            onChange={(e) => {
                              const newAs = [...(data.assumptions ?? [])]
                              newAs[i] = e.target.value
                              updateScope({ assumptions: newAs })
                            }}
                            maxLength={LIMITS.assumption}
                            placeholder='Project dependency (e.g. Client to provide API access)'
                            className='border-none bg-secondary/5 pr-16 font-normal shadow-none focus-visible:ring-1'
                          />
                          <CharCount
                            current={as.length}
                            limit={LIMITS.assumption}
                          />
                        </div>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='size-7 shrink-0 text-destructive hover:bg-destructive/10'
                          onClick={() =>
                            updateScope({
                              assumptions: data.assumptions?.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                        >
                          <Trash2 className='size-4' />
                        </Button>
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
