import { type HTMLAttributes, type SVGAttributes } from 'react'
import { cn } from '@/lib/utils'

export function LogoIcon({
  className,
  ...props
}: SVGAttributes<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 100 100'
      xmlns='http://www.w3.org/2000/svg'
      className={cn('size-9 shrink-0', className)}
      fill='currentColor'
      {...props}
    >
      {/* Geometric Triangular A */}
      <path d='M50 5 L95 95 L72 95 L50 48 L28 95 L5 95 Z' />
      <path d='M38 74 L62 74 L58 64 L42 64 Z' />
    </svg>
  )
}

export function Logo({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center gap-2.5', className)} {...props}>
      <LogoIcon />
      <span className='text-2xl font-black tracking-tighter uppercase'>
        Aerra
      </span>
    </div>
  )
}
