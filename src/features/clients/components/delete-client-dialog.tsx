import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useClients } from './clients-provider'

export function DeleteClientDialog() {
  const { deleteOpen, setDeleteOpen, currentClient } = useClients()

  const handleDelete = () => {
    // TODO: Replace with actual Supabase mutation
    toast.success(`Client "${currentClient?.name}" has been deleted`)
    setDeleteOpen(false)
  }

  return (
    <ConfirmDialog
      open={deleteOpen}
      onOpenChange={setDeleteOpen}
      title='Delete Client'
      desc={`Are you sure you want to delete "${currentClient?.name}"? This action cannot be undone.`}
      confirmText='Delete'
      destructive
      handleConfirm={handleDelete}
      className='sm:max-w-sm'
    />
  )
}
