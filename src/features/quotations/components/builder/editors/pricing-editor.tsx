import { useCallback, useMemo, useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { getCurrencySymbol } from '@/lib/currency'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

const LIMITS = {
  categoryName: 50,
  description: 200,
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

interface CategoryHeaderProps {
  category: string
  itemsCount: number
  onRename: (newName: string) => void
  onAddItem: () => void
}

function CategoryGroupHeader({
  category,
  itemsCount,
  onRename,
  onAddItem,
}: CategoryHeaderProps) {
  const [localValue, setLocalValue] = useState(category)

  // Sync with prop changes
  useEffect(() => {
    setLocalValue(category)
  }, [category])

  const handleBlur = () => {
    if (localValue.trim() && localValue !== category) {
      onRename(localValue.trim())
    } else {
      setLocalValue(category)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
    if (e.key === 'Escape') {
      setLocalValue(category)
      e.currentTarget.blur()
    }
  }

  return (
    <div className='flex items-start gap-3 px-1'>
      <div className='flex-1 space-y-1'>
        <Input
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          maxLength={LIMITS.categoryName}
          placeholder='Category Name'
          className='max-w-md border-none bg-transparent text-lg font-bold shadow-none focus-visible:ring-1'
        />
        <div className='flex justify-end'>
          <CharCount current={localValue.length} limit={LIMITS.categoryName} />
        </div>
      </div>
      <div className='flex items-baseline gap-2'>
        <Badge variant='outline' className='font-mono text-[10px]'>
          {itemsCount} ITEMS
        </Badge>
        <Button
          variant='ghost'
          size='sm'
          className='h-7 gap-1 text-[10px] font-bold'
          onClick={onAddItem}
        >
          <Plus className='size-3' />
          ADD ITEM
        </Button>
      </div>
    </div>
  )
}

interface PricingEditorProps {
  section: ProposalSection<'pricing'>
}

export function PricingEditor({ section }: PricingEditorProps) {
  const { document, updateSection } = useBuilderStore()
  const data = section.data

  const updateItems = useCallback(
    (newItems: ProposalSection<'pricing'>['data']['items']) => {
      updateSection(section.id, { items: newItems })
    },
    [section.id, updateSection]
  )

  const addItem = useCallback(
    (category: string = 'General') => {
      updateItems([
        ...data.items,
        {
          id: crypto.randomUUID(),
          description: '',
          quantity: 1,
          unitPrice: 0,
          taxRate: 0,
          isOptional: false,
          category,
          billingType: 'one-time',
        },
      ])
    },
    [data.items, updateItems]
  )

  const renameCategory = useCallback(
    (oldName: string, newName: string) => {
      updateItems(
        data.items.map((item) =>
          (item.category || 'General') === oldName
            ? { ...item, category: newName }
            : item
        )
      )
    },
    [data.items, updateItems]
  )

  const removeItem = useCallback(
    (id: string) => {
      updateItems(data.items.filter((item) => item.id !== id))
    },
    [data.items, updateItems]
  )

  const currencySymbol = useMemo(() => {
    return getCurrencySymbol(document?.currency || 'USD')
  }, [document?.currency])

  const updateItem = useCallback(
    (
      id: string,
      updates: Partial<ProposalSection<'pricing'>['data']['items'][0]>
    ) => {
      updateItems(
        data.items.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        )
      )
    },
    [data.items, updateItems]
  )

  // Group items by category
  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(data.items.map((item) => item.category || 'General'))
    )
    if (cats.length === 0) cats.push('General')
    return cats
  }, [data.items])

  const itemsByCategory = useMemo(() => {
    return categories.reduce(
      (acc, cat) => {
        acc[cat] = data.items.filter(
          (item) => (item.category || 'General') === cat
        )
        return acc
      },
      {} as Record<string, ProposalSection<'pricing'>['data']['items']>
    )
  }, [categories, data.items])

  const addNewCategory = useCallback(() => {
    // Generate unique category name
    const baseName = 'New Category'
    const existingCategories = categories.filter((c) => c.startsWith(baseName))
    let newCategoryName = baseName
    if (existingCategories.length > 0) {
      newCategoryName = `${baseName} ${existingCategories.length}`
    }
    addItem(newCategoryName)
  }, [categories, addItem])

  return (
    <div className='flex flex-col gap-8'>
      <div className='flex items-center justify-between'>
        <div className='flex flex-col gap-1'>
          <h3 className='text-sm font-bold tracking-widest text-muted-foreground uppercase'>
            Investment Configuration
          </h3>
          <p className='text-[11px] text-muted-foreground'>
            Define your project fees, recurring costs, and optional add-ons.
          </p>
        </div>
      </div>

      {/* Category Management */}
      <div className='flex max-h-[600px] flex-col gap-8 overflow-y-auto pr-2'>
        <div className='flex flex-col gap-8'>
          {categories.map((category) => (
            <div key={category} className='flex flex-col gap-4'>
              <div className='sticky top-0 z-20 -mx-2 bg-background/95 px-2 pt-1 pb-2 backdrop-blur-sm'>
                <CategoryGroupHeader
                  category={category}
                  itemsCount={itemsByCategory[category]?.length || 0}
                  onRename={(newName) => renameCategory(category, newName)}
                  onAddItem={() => addItem(category)}
                />
              </div>

              <div className='grid gap-4'>
                {itemsByCategory[category]?.map((item) => (
                  <Card
                    key={item.id}
                    className={cn(
                      'relative overflow-hidden py-0 transition-all duration-200',
                      item.isOptional &&
                        'border-dashed opacity-80 grayscale-[0.5]'
                    )}
                  >
                    <CardContent className='p-4'>
                      <div className='grid gap-4'>
                        <div className='grid gap-2'>
                          <div className='flex items-start gap-2'>
                            <div className='flex-1 space-y-1'>
                              <Input
                                value={item.description}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    description: e.target.value,
                                  })
                                }
                                maxLength={LIMITS.description}
                                placeholder='e.g. Solution Architecture & Design'
                                className='border-none bg-secondary/5 font-bold shadow-none focus-visible:ring-1'
                              />
                              <div className='flex justify-end'>
                                <CharCount
                                  current={(item.description || '').length}
                                  limit={LIMITS.description}
                                />
                              </div>
                            </div>
                            <Button
                              variant='ghost'
                              size='icon'
                              className='size-7 shrink-0 text-destructive hover:bg-destructive/10'
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className='size-4' />
                            </Button>
                          </div>
                        </div>

                        <div className='grid grid-cols-2 gap-4'>
                          <div className='col-span-1 grid gap-2'>
                            <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                              Unit Price
                            </Label>
                            <div className='relative'>
                              <span className='absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground/50'>
                                {currencySymbol}
                              </span>
                              <Input
                                type='number'
                                value={item.unitPrice}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    unitPrice: Number(e.target.value),
                                  })
                                }
                                className='border-none bg-secondary/5 pl-7 font-mono shadow-none focus-visible:ring-1'
                              />
                            </div>
                          </div>
                          <div className='col-span-1 grid gap-2'>
                            <Label className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
                              Billing Cycle
                            </Label>
                            <Select
                              value={item.billingType}
                              onValueChange={(v) =>
                                updateItem(item.id, {
                                  billingType:
                                    v as ProposalSection<'pricing'>['data']['items'][0]['billingType'],
                                })
                              }
                            >
                              <SelectTrigger className='w-full border-none bg-secondary/5 font-bold shadow-none focus-visible:ring-1'>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value='one-time'>
                                  ONE-TIME
                                </SelectItem>
                                <SelectItem value='milestone'>
                                  MILESTONE
                                </SelectItem>
                                <SelectItem value='monthly'>MONTHLY</SelectItem>
                                <SelectItem value='quarterly'>
                                  QUARTERLY
                                </SelectItem>
                                <SelectItem value='annual'>ANNUAL</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className='flex items-center justify-between border-t border-muted/20 pt-3'>
                          <div className='flex items-center space-x-3'>
                            <Switch
                              id={`optional-${item.id}`}
                              checked={item.isOptional}
                              onCheckedChange={(v) =>
                                updateItem(item.id, { isOptional: v })
                              }
                            />
                            <div className='flex flex-col'>
                              <Label
                                htmlFor={`optional-${item.id}`}
                                className='cursor-pointer text-xs font-bold tracking-wider uppercase'
                              >
                                Mark as Optional
                              </Label>
                              <span className='text-[9px] text-muted-foreground'>
                                Excludes from main totals
                              </span>
                            </div>
                          </div>

                          <div className='flex items-center gap-2'>
                            <span className='font-mono text-xs font-bold text-muted-foreground'>
                              Subtotal:
                            </span>
                            <span className='font-mono text-sm font-bold'>
                              {currencySymbol}
                              {item.unitPrice.toLocaleString()}
                            </span>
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

        <div className='flex flex-col gap-3'>
          <Button
            onClick={addNewCategory}
            className='h-12 w-full border-2 border-dashed font-bold'
            variant='outline'
          >
            <Plus className='mr-2 size-4' />
            CREATE NEW CATEGORY
          </Button>
        </div>
      </div>
    </div>
  )
}
