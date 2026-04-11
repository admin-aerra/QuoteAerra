import { useEffect, useState } from 'react'
import { SearchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSearch } from '@/context/search-provider'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Header({ className, fixed, children, ...props }: HeaderProps) {
  const [offset, setOffset] = useState(0)
  const { setOpen } = useSearch()

  useEffect(() => {
    const onScroll = () => {
      setOffset(document.body.scrollTop || document.documentElement.scrollTop)
    }

    // Add scroll listener to the body
    document.addEventListener('scroll', onScroll, { passive: true })

    // Clean up the event listener on unmount
    return () => document.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'z-50 h-16',
        fixed && 'header-fixed peer/header sticky top-0 w-[inherit]',
        offset > 10 && fixed ? 'shadow' : 'shadow-none',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          'relative flex h-full items-center gap-3 p-4 sm:gap-4',
          offset > 10 &&
            fixed &&
            'after:absolute after:inset-0 after:-z-10 after:bg-background/20 after:backdrop-blur-lg'
        )}
      >
        {/* Sidebar trigger with proper 44×44px touch target on mobile */}
        <div className='flex h-11 w-11 items-center justify-center md:h-auto md:w-auto'>
          <SidebarTrigger variant='outline' className='size-7' />
        </div>
        <Separator orientation='vertical' className='h-6' />
        
        {/* Mobile search icon - opens CommandMenu */}
        <Button
          variant='ghost'
          size='icon'
          className='flex md:hidden h-11 w-11'
          onClick={() => setOpen(true)}
          aria-label='Search'
        >
          <SearchIcon size={20} />
        </Button>
        
        {children}
      </div>
    </header>
  )
}
