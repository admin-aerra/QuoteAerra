import { useNavigate } from '@tanstack/react-router'
import type { Quotation } from '@/lib/types'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useDeleteQuotation } from '../hooks/use-quotations'

interface DeleteQuotationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quotation: Quotation | null
}

export function DeleteQuotationDialog({
  open,
  onOpenChange,
  quotation,
}: DeleteQuotationDialogProps) {
  const navigate = useNavigate()
  const deleteQuotation = useDeleteQuotation()

  const handleDelete = () => {
    if (!quotation?.id) return
    deleteQuotation.mutate(quotation.id, {
      onSuccess: () => {
        onOpenChange(false)
        navigate({ to: '/quotations', replace: true })
      },
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='Delete Quotation'
      desc={`Are you sure you want to delete "${quotation?.number}"? This action cannot be undone.`}
      confirmText='Delete'
      variant='destructive'
      handleConfirm={handleDelete}
      isLoading={deleteQuotation.isPending}
      className='sm:max-w-sm'
    />
  )
}
