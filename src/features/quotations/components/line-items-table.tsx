import { useFieldArray, useFormContext } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { calculateLineItemAmount } from '../lib/calculations'

export function LineItemsTable() {
  const { control, register, watch, setValue } = useFormContext()
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'line_items',
  })

  const lineItems = watch('line_items') ?? []

  const handleFieldChange = (
    index: number,
    fieldName?: 'quantity' | 'unit_price',
    fieldValue?: number
  ) => {
    const item = lineItems[index]
    if (item) {
      // Use the new field value if provided, otherwise use the current watched value
      const quantity =
        fieldName === 'quantity'
          ? Number(fieldValue) || 0
          : Number(item.quantity) || 0
      const unitPrice =
        fieldName === 'unit_price'
          ? Number(fieldValue) || 0
          : Number(item.unit_price) || 0

      const amount = calculateLineItemAmount(quantity, unitPrice)
      // Update the entire line item object to ensure proper reactivity
      setValue(
        `line_items.${index}`,
        { ...item, quantity, unit_price: unitPrice, amount },
        { shouldDirty: true, shouldTouch: true }
      )
    }
  }

  const subtotal = lineItems.reduce(
    (sum: number, item: { amount: number }) => sum + (Number(item.amount) || 0),
    0
  )

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h3 className='text-lg font-semibold'>Line Items</h3>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={() =>
            append({
              id: crypto.randomUUID(),
              description: '',
              quantity: 1,
              unit_price: 0,
              tax_rate: 0,
              amount: 0,
            })
          }
        >
          <Plus className='me-1 h-4 w-4' />
          Add Item
        </Button>
      </div>

      {/* Desktop Table View */}
      <div className='hidden overflow-hidden rounded-md border md:block'>
        <div className='min-w-full'>
          {/* Header */}
          <div className='grid grid-cols-12 gap-4 border-b bg-muted/50 px-4 py-3 text-sm font-medium text-muted-foreground'>
            <div className='col-span-5'>Description</div>
            <div className='col-span-2 text-center'>Quantity</div>
            <div className='col-span-2 text-center'>Unit Price</div>
            <div className='col-span-1 text-center'>Tax %</div>
            <div className='col-span-1 text-right'>Amount</div>
            <div className='col-span-1 w-12' />
          </div>

          {/* Rows */}
          {fields.map((field, index) => (
            <div
              key={field.id}
              className='grid grid-cols-12 items-center gap-4 border-b px-4 py-2 last:border-b-0'
            >
              <div className='col-span-5'>
                <Input
                  {...register(`line_items.${index}.description`)}
                  placeholder='Item description'
                  className='border-0 bg-transparent px-0 shadow-none focus-visible:ring-0'
                />
              </div>
              <div className='col-span-2'>
                <Input
                  type='number'
                  min={0}
                  {...register(`line_items.${index}.quantity`, {
                    valueAsNumber: true,
                  })}
                  onChange={(e) => {
                    const value = Number(e.target.value) || 0
                    register(`line_items.${index}.quantity`, {
                      valueAsNumber: true,
                    }).onChange(e)
                    handleFieldChange(index, 'quantity', value)
                  }}
                  className='border-0 bg-transparent text-center shadow-none focus-visible:ring-0'
                />
              </div>
              <div className='col-span-2'>
                <Input
                  type='number'
                  min={0}
                  step='0.01'
                  {...register(`line_items.${index}.unit_price`, {
                    valueAsNumber: true,
                  })}
                  onChange={(e) => {
                    const value = Number(e.target.value) || 0
                    register(`line_items.${index}.unit_price`, {
                      valueAsNumber: true,
                    }).onChange(e)
                    handleFieldChange(index, 'unit_price', value)
                  }}
                  className='border-0 bg-transparent text-center shadow-none focus-visible:ring-0'
                />
              </div>
              <div className='col-span-1'>
                <Input
                  type='number'
                  min={0}
                  max={100}
                  {...register(`line_items.${index}.tax_rate`, {
                    valueAsNumber: true,
                  })}
                  onChange={(e) => {
                    register(`line_items.${index}.tax_rate`, {
                      valueAsNumber: true,
                    }).onChange(e)
                    handleFieldChange(index)
                  }}
                  className='border-0 bg-transparent text-center shadow-none focus-visible:ring-0'
                />
              </div>
              <div className='col-span-1 text-right font-mono text-sm tabular-nums'>
                {(Number(lineItems[index]?.amount) || 0).toFixed(2)}
              </div>
              <div className='col-span-1 flex justify-end'>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='h-8 w-8'
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                >
                  <Trash2 className='h-4 w-4 text-destructive' />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className='space-y-4 md:hidden'>
        {fields.map((field, index) => (
          <div
            key={field.id}
            className='relative space-y-3 rounded-lg border bg-card p-4 shadow-sm'
          >
            <div className='flex items-start justify-between gap-2'>
              <div className='flex-1'>
                <label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                  Description
                </label>
                <Input
                  {...register(`line_items.${index}.description`)}
                  placeholder='Item description'
                  className='mt-1 h-auto border-0 bg-transparent p-0 text-base shadow-none focus-visible:ring-0'
                />
              </div>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='h-8 w-8 shrink-0'
                onClick={() => remove(index)}
                disabled={fields.length === 1}
              >
                <Trash2 className='h-4 w-4 text-destructive' />
              </Button>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                  Quantity
                </label>
                <Input
                  type='number'
                  min={0}
                  {...register(`line_items.${index}.quantity`, {
                    valueAsNumber: true,
                  })}
                  onChange={(e) => {
                    const value = Number(e.target.value) || 0
                    register(`line_items.${index}.quantity`, {
                      valueAsNumber: true,
                    }).onChange(e)
                    handleFieldChange(index, 'quantity', value)
                  }}
                  className='mt-1 h-9'
                />
              </div>
              <div>
                <label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                  Unit Price
                </label>
                <Input
                  type='number'
                  min={0}
                  step='0.01'
                  {...register(`line_items.${index}.unit_price`, {
                    valueAsNumber: true,
                  })}
                  onChange={(e) => {
                    const value = Number(e.target.value) || 0
                    register(`line_items.${index}.unit_price`, {
                      valueAsNumber: true,
                    }).onChange(e)
                    handleFieldChange(index, 'unit_price', value)
                  }}
                  className='mt-1 h-9'
                />
              </div>
            </div>

            <div className='flex items-center justify-between border-t pt-3'>
              <div className='flex items-center gap-2'>
                <label className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                  Tax %
                </label>
                <Input
                  type='number'
                  min={0}
                  max={100}
                  {...register(`line_items.${index}.tax_rate`, {
                    valueAsNumber: true,
                  })}
                  onChange={(e) => {
                    register(`line_items.${index}.tax_rate`, {
                      valueAsNumber: true,
                    }).onChange(e)
                    handleFieldChange(index)
                  }}
                  className='h-7 w-16 px-2 text-xs'
                />
              </div>
              <div className='text-right'>
                <label className='block text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                  Amount
                </label>
                <span className='font-mono font-bold'>
                  {(Number(lineItems[index]?.amount) || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className='flex justify-end border-t px-4 py-3 text-sm md:border-t-0'>
        <span className='me-4 text-muted-foreground'>Subtotal:</span>
        <span className='font-semibold'>{subtotal.toFixed(2)}</span>
      </div>
    </div>
  )
}
