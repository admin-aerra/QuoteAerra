import { ConfirmDialog } from '@/components/confirm-dialog'
import { useDeleteClient } from '../hooks/use-clients'
import { useClientsContext } from './clients-provider'

export function DeleteClientDialog() {
  const { deleteOpen, setDeleteOpen, currentClient } = useClientsContext()
  const deleteMutation = useDeleteClient()

  const handleDelete = () => {
    if (currentClient) {
      deleteMutation.mutate(currentClient.id, {
        onSuccess: () => {
          setDeleteOpen(false)
        },
      })
    }
  }

  return (
    <ConfirmDialog
      open={deleteOpen}
      onOpenChange={setDeleteOpen}
      title='Delete Client'
      description={`Are you sure you want to delete ${currentClient?.name}? This action cannot be undone.`}
      confirmText='Delete'
      variant='destructive'
      loading={deleteMutation.isPending}
      onConfirm={handleDelete}
    />
  )
}
