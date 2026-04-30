import { useEffect } from 'react'
import { useBlocker } from '@tanstack/react-router'
import { ConfirmDialog } from '@/components/confirm-dialog'

interface UnsavedChangesProps {
  isDirty: boolean
  title?: string
  description?: string
}

export function UnsavedChanges({
  isDirty,
  title = 'Unsaved Changes',
  description = 'You have unsaved changes. Are you sure you want to leave? Your changes will be lost.',
}: UnsavedChangesProps) {
  const blocker = useBlocker({
    shouldBlockFn: () => isDirty,
    withResolver: true,
  }) as { status: string; proceed: () => void; reset: () => void } | undefined

  // Browser level navigation (tab close/refresh)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  if (!blocker) return null

  return (
    <ConfirmDialog
      open={blocker.status === 'blocked'}
      onOpenChange={(isOpen) => {
        if (!isOpen && blocker.reset) blocker.reset()
      }}
      title={title}
      desc={description}
      confirmText='Leave'
      cancelBtnText='Stay'
      variant='destructive'
      handleConfirm={() => blocker.proceed()}
    />
  )
}
