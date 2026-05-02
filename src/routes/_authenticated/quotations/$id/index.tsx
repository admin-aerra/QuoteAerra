import { useMemo, useState } from 'react'
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Pencil,
  Download,
  Copy,
  Share2,
  Trash2,
  MoreHorizontal,
  ArrowRightLeft,
  Minus,
  Plus,
} from 'lucide-react'
import { toast } from 'sonner'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { ConfigDrawer } from '@/components/config-drawer'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ShareDialog } from '@/components/share-dialog'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProposalViewer } from '@/features/quotations/components/builder/preview/proposal-viewer'
import {
  useQuotation,
  useDeleteQuotation,
} from '@/features/quotations/hooks/use-quotations'
import { convertQuotationToProposal } from '@/features/quotations/lib/proposal-converter'

function QuotationDetail({ id }: { id: string }) {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [shareOpen, setShareOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [previewZoom, setPreviewZoom] = useState(isMobile ? 50 : 100)

  const { data: quotation, isLoading } = useQuotation(id)
  const deleteMutation = useDeleteQuotation()

  const proposalDocument = useMemo(() => {
    if (!quotation) return null
    return convertQuotationToProposal(quotation)
  }, [quotation])

  if (isLoading) {
    return (
      <div className='flex h-screen flex-col overflow-hidden bg-background'>
        <Header fixed>
          <Search />
          <div className='ms-auto flex items-center space-x-4'>
            <ThemeSwitch />
            <ConfigDrawer />
            <ProfileDropdown />
          </div>
        </Header>
        <Main className='flex flex-1 flex-col items-center justify-center gap-6'>
          <div className='flex flex-col items-center gap-4'>
            <Skeleton className='h-8 w-64' />
            <Skeleton className='h-[600px] w-[500px] rounded-lg' />
          </div>
        </Main>
      </div>
    )
  }

  if (!quotation || !proposalDocument) throw notFound()

  const handleDelete = () => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        navigate({ to: '/quotations' })
      },
    })
  }

  const isConverted = quotation.status === 'converted'

  const handleZoomIn = () => setPreviewZoom((prev) => Math.min(prev + 10, 200))
  const handleZoomOut = () => setPreviewZoom((prev) => Math.max(prev - 10, 30))
  const handleResetZoom = () => setPreviewZoom(100)

  return (
    <div className='flex h-screen flex-col overflow-hidden bg-background'>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex-1 overflow-hidden p-0' fixed fluid>
        <div className='relative flex h-full flex-col'>
          {/* Floating Controls */}
          <div className='absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-background/80 p-1.5 shadow-xl backdrop-blur-md transition-all hover:bg-background'>
            <TooltipProvider delayDuration={0}>
              <div className='flex items-center gap-1'>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 rounded-full'
                      onClick={() => navigate({ to: '/quotations' })}
                    >
                      <ArrowLeft className='h-4 w-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side='top'>Back to list</TooltipContent>
                </Tooltip>

                <Separator orientation='vertical' className='mx-1 h-6' />

                {!isConverted && (
                  <>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='h-8 w-8 rounded-full'
                          onClick={() =>
                            navigate({ to: `/quotations/${quotation.id}/edit` })
                          }
                        >
                          <Pencil className='h-4 w-4' />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side='top'>Edit Quotation</TooltipContent>
                    </Tooltip>

                    {(quotation.status === 'accepted' ||
                      quotation.status === 'sent') && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                            className='h-8 w-8 rounded-full text-primary'
                            onClick={() =>
                              navigate({
                                to: `/quotations/${quotation.id}/convert`,
                              })
                            }
                          >
                            <ArrowRightLeft className='h-4 w-4' />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side='top'>
                          Convert to Invoice
                        </TooltipContent>
                      </Tooltip>
                    )}
                    <Separator orientation='vertical' className='mx-1 h-6' />
                  </>
                )}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 rounded-full'
                      onClick={handleZoomOut}
                      disabled={previewZoom <= 30}
                    >
                      <Minus className='h-4 w-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side='top'>Zoom Out</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      className='h-8 min-w-[3rem] rounded-full px-2 text-xs font-medium'
                      onClick={handleResetZoom}
                    >
                      {previewZoom}%
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side='top'>Reset Zoom</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 rounded-full'
                      onClick={handleZoomIn}
                      disabled={previewZoom >= 200}
                    >
                      <Plus className='h-4 w-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side='top'>Zoom In</TooltipContent>
                </Tooltip>
              </div>

              <Separator orientation='vertical' className='mx-1 h-6' />

              <div className='flex items-center gap-1'>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 rounded-full'
                      onClick={() =>
                        window.open(
                          `/quotations/${quotation.id}/export`,
                          '_blank'
                        )
                      }
                    >
                      <Download className='h-4 w-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side='top'>Download PDF</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 rounded-full'
                      onClick={() => setShareOpen(true)}
                    >
                      <Share2 className='h-4 w-4' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side='top'>Share Link</TooltipContent>
                </Tooltip>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 rounded-full'
                    >
                      <MoreHorizontal className='h-4 w-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end' side='top' className='mb-2'>
                    <DropdownMenuItem
                      onClick={() => {
                        toast.info('Duplicating quotation...')
                      }}
                    >
                      <Copy className='me-2 h-4 w-4' /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant='destructive'
                      onClick={() => setDeleteOpen(true)}
                    >
                      <Trash2 className='me-2 h-4 w-4' /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TooltipProvider>
          </div>

          {/* Document Preview */}
          <div className='flex-1 overflow-auto bg-muted/30 p-4 pt-12 sm:p-8 lg:p-12'>
            <div className='mx-auto max-w-[1000px]'>
              <ProposalViewer
                document={proposalDocument}
                previewZoom={previewZoom}
              />
            </div>
          </div>
        </div>
      </Main>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        entityType='quotation'
        entityId={quotation?.id ?? ''}
        existingToken={
          (quotation as Record<string, unknown>)?.share_token as
            | string
            | undefined
        }
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title='Delete Quotation'
        desc='Are you sure you want to delete this quotation? This action cannot be undone.'
        confirmText='Delete'
        variant='destructive'
        isLoading={deleteMutation.isPending}
        handleConfirm={handleDelete}
      />
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/quotations/$id/')({
  component: QuotationDetailPage,
})

function QuotationDetailPage() {
  const { id } = Route.useParams()
  return <QuotationDetail id={id} />
}
