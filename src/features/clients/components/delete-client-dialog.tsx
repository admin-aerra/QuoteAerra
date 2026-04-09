import { ConfirmDialog } from '@/components/confirm-dialog'
import { useDeleteClient } from '../hooks/use-clients'
import { useClients } from './clients-provider'

export function DeleteClientDialog() {
  const { deleteOpen, setDeleteOpen, currentClient } = useClients()
  const deleteMutation = useDeleteClient()

  const handleDelete = () => {
    if (!currentClient?.id) return
    deleteMutation.mutate(currentClient.id, {
      onSuccess: () => {
        setDeleteOpen(false)
      },
    })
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
      isLoading={deleteMutation.isPending}
      className='sm:max-w-sm'
    />
  )
}
