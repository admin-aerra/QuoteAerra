import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import type { Quotation } from '@/lib/types'
import { ConfirmDialog } from '@/components/confirm-dialog'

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

  const handleDelete = () => {
    // TODO: Replace with actual Supabase mutation
    toast.success(`Quotation "${quotation?.number}" has been deleted`)
    onOpenChange(false)
    navigate({ to: '/quotations' })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='Delete Quotation'
      desc={`Are you sure you want to delete "${quotation?.number}"? This action cannot be undone.`}
      confirmText='Delete'
      destructive
      handleConfirm={handleDelete}
      className='sm:max-w-sm'
    />
  )
}
