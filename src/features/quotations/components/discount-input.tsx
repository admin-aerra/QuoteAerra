import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface DiscountInputProps {
  type: 'percentage' | 'fixed' | null
  value: number
  onTypeChange: (type: 'percentage' | 'fixed' | null) => void
  onValueChange: (value: number) => void
}

export function DiscountInput({
  type,
  value,
  onTypeChange,
  onValueChange,
}: DiscountInputProps) {
  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium'>Discount</label>
      <div className='flex gap-2'>
        <Select
          value={type ?? 'none'}
          onValueChange={(val) =>
            onTypeChange(
              val === 'none' ? null : (val as 'percentage' | 'fixed')
            )
          }
        >
          <SelectTrigger className='w-32'>
            <SelectValue placeholder='Type' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='none'>None</SelectItem>
            <SelectItem value='percentage'>Percentage (%)</SelectItem>
            <SelectItem value='fixed'>Fixed Amount</SelectItem>
          </SelectContent>
        </Select>
        {type && (
          <Input
            type='number'
            min={0}
            value={value}
            onChange={(e) => onValueChange(Number(e.target.value))}
            placeholder={type === 'percentage' ? '10' : '100'}
          />
        )}
      </div>
    </div>
  )
}
