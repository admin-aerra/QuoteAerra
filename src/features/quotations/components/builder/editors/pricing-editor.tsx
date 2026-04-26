import { Check, Clock, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface PricingEditorProps {
  section: ProposalSection<'pricing'>
}

export function PricingEditor({ section }: PricingEditorProps) {
  const { updateSection } = useBuilderStore()
  const data = section.data

  const updateItems = (
    newItems: ProposalSection<'pricing'>['data']['items']
  ) => {
    updateSection(section.id, { items: newItems })
  }

  const addItem = () => {
    updateItems([
      ...data.items,
      {
        id: crypto.randomUUID(),
        description: '',
        quantity: 1,
        unitPrice: 0,
        taxRate: 0,
        isOptional: false,
        category: 'General',
        billingType: 'one-time',
      },
    ])
  }

  const removeItem = (id: string) => {
    updateItems(data.items.filter((item) => item.id !== id))
  }

  const updateItem = (
    id: string,
    updates: Partial<ProposalSection<'pricing'>['data']['items'][0]>
  ) => {
    updateItems(
      data.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      )
    )
  }

  // Group items by category
  const categories = Array.from(
    new Set(data.items.map((item) => item.category))
  )
  if (categories.length === 0) categories.push('General')

  const itemsByCategory = categories.reduce(
    (acc, cat) => {
      acc[cat] = data.items.filter((item) => item.category === cat)
      return acc
    },
    {} as Record<string, ProposalSection<'pricing'>['data']['items']>
  )

  // Totals calculation
  const requiredItems = data.items.filter((item) => !item.isOptional)
  const optionalItems = data.items.filter((item) => item.isOptional)

  const calculateTotal = (
    items: ProposalSection<'pricing'>['data']['items']
  ) => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  }

  const subtotal = calculateTotal(requiredItems)
  const optionalTotal = calculateTotal(optionalItems)

  const discount =
    data.discountType === 'percentage'
      ? (subtotal * data.discountValue) / 100
      : data.discountValue

  const total = subtotal - discount

  return (
    <div className='space-y-8'>
      {/* Category Management */}
      <div className='space-y-4'>
        {categories.map((category) => (
          <div key={category} className='space-y-4'>
            <div className='flex items-center justify-between'>
              <h3 className='text-sm font-semibold tracking-wider text-muted-foreground uppercase'>
                {category}
              </h3>
              <Badge variant='outline'>
                {itemsByCategory[category]?.length || 0} Items
              </Badge>
            </div>

            <div className='grid gap-4'>
              {itemsByCategory[category]?.map((item) => (
                <Card
                  key={item.id}
                  className={cn(
                    'relative transition-opacity',
                    item.isOptional && 'opacity-80'
                  )}
                >
                  <CardContent className='p-4 pt-6'>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='absolute top-2 right-2 size-7 text-destructive hover:bg-destructive/10'
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className='size-4' />
                    </Button>

                    <div className='grid gap-4'>
                      <div className='grid gap-2'>
                        <Label className='text-[10px] font-bold uppercase'>
                          Description
                        </Label>
                        <Input
                          value={item.description}
                          onChange={(e) =>
                            updateItem(item.id, { description: e.target.value })
                          }
                          placeholder='e.g. Website Development'
                        />
                      </div>

                      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                        <div className='grid gap-2'>
                          <Label className='text-[10px] font-bold uppercase'>
                            Qty
                          </Label>
                          <Input
                            type='number'
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(item.id, {
                                quantity: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className='grid gap-2'>
                          <Label className='text-[10px] font-bold uppercase'>
                            Price
                          </Label>
                          <Input
                            type='number'
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateItem(item.id, {
                                unitPrice: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className='grid gap-2'>
                          <Label className='text-[10px] font-bold uppercase'>
                            Billing
                          </Label>
                          <Select
                            value={item.billingType}
                            onValueChange={(v) =>
                              updateItem(item.id, {
                                billingType: v as 'one-time' | 'recurring',
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='one-time'>One-time</SelectItem>
                              <SelectItem value='recurring'>
                                Recurring
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className='grid gap-2'>
                          <Label className='text-[10px] font-bold uppercase'>
                            Category
                          </Label>
                          <Input
                            value={item.category}
                            onChange={(e) =>
                              updateItem(item.id, { category: e.target.value })
                            }
                            placeholder='Category'
                          />
                        </div>
                      </div>

                      <div className='flex items-center gap-6 pt-2'>
                        <div className='flex items-center space-x-2'>
                          <Switch
                            id={`optional-${item.id}`}
                            checked={item.isOptional}
                            onCheckedChange={(v) =>
                              updateItem(item.id, { isOptional: v })
                            }
                          />
                          <Label
                            htmlFor={`optional-${item.id}`}
                            className='cursor-pointer text-xs'
                          >
                            Optional Add-on
                          </Label>
                        </div>

                        <div className='flex items-center gap-1.5'>
                          {item.billingType === 'recurring' ? (
                            <Badge
                              variant='secondary'
                              className='border-none bg-blue-500/10 text-blue-600'
                            >
                              <Clock className='mr-1 size-3' />
                              Recurring
                            </Badge>
                          ) : (
                            <Badge
                              variant='secondary'
                              className='border-none bg-green-500/10 text-green-600'
                            >
                              <Check className='mr-1 size-3' />
                              One-time
                            </Badge>
                          )}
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

      <Button onClick={addItem} className='w-full' variant='outline'>
        <Plus className='mr-2 size-4' />
        Add Line Item
      </Button>

      <Card className='border-dashed bg-muted/30'>
        <CardHeader>
          <CardTitle className='text-lg'>Financial Summary</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid gap-2'>
            <div className='flex items-center justify-between text-sm'>
              <span className='text-muted-foreground'>Standard Subtotal</span>
              <span className='font-medium'>${subtotal.toLocaleString()}</span>
            </div>

            <div className='flex items-center justify-between text-sm'>
              <div className='flex items-center gap-2'>
                <Label className='text-muted-foreground'>Discount</Label>
                <div className='flex items-center gap-2'>
                  <Select
                    value={data.discountType}
                    onValueChange={(v) =>
                      updateSection(section.id, {
                        discountType: v as 'fixed' | 'percentage',
                      })
                    }
                  >
                    <SelectTrigger className='h-7 w-24 text-[10px]'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='percentage'>Percent %</SelectItem>
                      <SelectItem value='fixed'>Fixed $</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    className='h-7 w-16 text-[10px]'
                    type='number'
                    value={data.discountValue}
                    onChange={(e) =>
                      updateSection(section.id, {
                        discountValue: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <span className='font-medium text-green-600'>
                -${discount.toLocaleString()}
              </span>
            </div>

            <Separator className='my-2' />

            <div className='flex items-center justify-between'>
              <span className='font-bold'>Project Total</span>
              <span className='text-xl font-black'>
                ${total.toLocaleString()}
              </span>
            </div>

            {optionalTotal > 0 && (
              <div className='mt-2 flex items-center justify-between border-t border-muted-foreground/10 pt-2 text-xs italic'>
                <span className='text-muted-foreground'>
                  Potential Add-ons Total
                </span>
                <span>+ ${optionalTotal.toLocaleString()}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
