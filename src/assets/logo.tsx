import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function LogoIcon({
  className,
  ...props
}: HTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src='/images/logos/icon-logo.png'
      alt='Aerra Icon'
      className={cn('size-16 shrink-0 object-cover', className)}
      {...props}
    />
  )
}

export function Logo({
  className,
  ...props
}: HTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src='/images/logos/logo.png'
      alt='Aerra Logo'
      className={cn('size-86 shrink-0 object-cover', className)}
      {...props}
    />
  )
}
