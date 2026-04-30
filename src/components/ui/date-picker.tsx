import * as React from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DatePickerProps {
  date?: Date
  onSelect?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  popoverAlign?: 'center' | 'start' | 'end'
  initialFocus?: boolean
}

export function DatePicker({
  date,
  onSelect,
  placeholder = 'Pick a date',
  disabled = false,
  className,
  popoverAlign = 'start',
  initialFocus = true,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const isInputStyle = className?.includes('border-none')

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild disabled={disabled}>
        <Button
          variant={isInputStyle ? 'ghost' : 'outline'}
          className={cn(
            'w-full justify-start text-left font-normal',
            !date && 'text-muted-foreground',
            isInputStyle &&
              'border border-transparent bg-secondary/5 shadow-none hover:bg-secondary/10 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/50',
            className
          )}
        >
          <CalendarIcon className='mr-2 size-4' />
          {date ? format(date, 'PPP') : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align={popoverAlign}>
        <Calendar
          mode='single'
          selected={date}
          onSelect={(selectedDate) => {
            onSelect?.(selectedDate)
            if (selectedDate) {
              setOpen(false)
            }
          }}
          initialFocus={initialFocus}
        />
      </PopoverContent>
    </Popover>
  )
}
