import { Button } from '@/components/ui/button'
import type { DateRange } from '../lib/dashboard-data'

interface DateRangeFilterProps {
  value: DateRange
  onChange: (range: DateRange) => void
}

const RANGES: { value: DateRange; label: string }[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: 'all', label: 'All Time' },
]

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  return (
    <div className='flex items-center justify-around gap-1 rounded-lg bg-muted p-1'>
      {RANGES.map((range) => (
        <Button
          key={range.value}
          variant={value === range.value ? 'default' : 'ghost'}
          size='sm'
          onClick={() => onChange(range.value)}
        >
          {range.label}
        </Button>
      ))}
    </div>
  )
}
