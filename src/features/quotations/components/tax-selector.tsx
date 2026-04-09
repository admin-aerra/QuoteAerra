import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface TaxSelectorProps {
  value: number
  onChange: (value: number) => void
}

const COMMON_RATES = [
  { label: 'No Tax', value: 0 },
  { label: '5%', value: 5 },
  { label: '10%', value: 10 },
  { label: '15%', value: 15 },
  { label: '20% (VAT)', value: 20 },
]

export function TaxSelector({ value, onChange }: TaxSelectorProps) {
  const isCustom = !COMMON_RATES.some((r) => r.value === value)

  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium'>Tax Rate</label>
      <Select
        value={isCustom ? 'custom' : String(value)}
        onValueChange={(val) => {
          if (val === 'custom') {
            onChange(12) // default custom value
          } else {
            onChange(Number(val))
          }
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder='Select tax rate' />
        </SelectTrigger>
        <SelectContent>
          {COMMON_RATES.map((rate) => (
            <SelectItem key={rate.value} value={String(rate.value)}>
              {rate.label}
            </SelectItem>
          ))}
          {isCustom && (
            <SelectItem value='custom'>Custom ({value}%)</SelectItem>
          )}
        </SelectContent>
      </Select>
      {isCustom && (
        <input
          type='number'
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
        />
      )}
    </div>
  )
}
