import { Outlet } from '@tanstack/react-router'

export function PublicLayout() {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4'>
      <Outlet />
    </div>
  )
}
