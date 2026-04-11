import { useState } from 'react'
import { Copy, Check, Link, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  useGenerateShareToken,
  useDeleteShareToken,
} from '@/hooks/use-share-token'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

interface ShareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entityType: 'quotation' | 'invoice'
  entityId: string
  existingToken?: string | null
}

export function ShareDialog({
  open,
  onOpenChange,
  entityType,
  entityId,
  existingToken,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false)
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
  const sharePath = entityType === 'quotation' ? '/q' : '/i'

  const generateMutation = useGenerateShareToken()
  const deleteMutation = useDeleteShareToken()

  const shareToken = existingToken || generateMutation.data?.token
  const shareUrl = shareToken ? `${baseUrl}${sharePath}/${shareToken}` : ''

  const handleGenerate = () => {
    generateMutation.mutate({ entityType, entityId })
  }

  const handleCopy = async () => {
    if (!shareUrl) return
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    toast.success('Share link copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRevoke = () => {
    deleteMutation.mutate(
      { entityType, entityId },
      {
        onSuccess: () => {
          toast.success('Share link revoked')
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Link className='h-5 w-5' />
            Share {entityType === 'quotation' ? 'Quotation' : 'Invoice'}
          </DialogTitle>
          <DialogDescription>
            Generate a public link that anyone can view without logging in.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {!shareToken ? (
            <Button
              onClick={handleGenerate}
              className='w-full'
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending
                ? 'Generating...'
                : 'Generate Share Link'}
            </Button>
          ) : (
            <>
              <div className='flex items-center gap-2'>
                <Input value={shareUrl} readOnly className='flex-1' />
                <Button
                  variant={copied ? 'default' : 'outline'}
                  size='icon'
                  onClick={handleCopy}
                  disabled={!shareUrl}
                >
                  {copied ? (
                    <Check className='h-4 w-4' />
                  ) : (
                    <Copy className='h-4 w-4' />
                  )}
                </Button>
              </div>
              <p className='text-xs text-muted-foreground'>
                This link expires in 30 days. You can revoke it anytime.
              </p>
              <Button
                variant='destructive'
                size='sm'
                onClick={handleRevoke}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className='me-1.5 h-3.5 w-3.5' />
                Revoke Link
              </Button>
            </>
          )}
        </div>

        <DialogFooter className='sm:justify-end'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
