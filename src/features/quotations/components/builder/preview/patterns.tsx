import { cn } from '@/lib/utils'

export function DotPattern({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('pointer-events-none absolute opacity-20', className)}
      {...props}
    >
      <svg width='100%' height='100%'>
        <pattern
          id='dotPattern'
          x='0'
          y='0'
          width='20'
          height='20'
          patternUnits='userSpaceOnUse'
        >
          <circle cx='2' cy='2' r='1' fill='currentColor' />
        </pattern>
        <rect width='100%' height='100%' fill='url(#dotPattern)' />
      </svg>
    </div>
  )
}
