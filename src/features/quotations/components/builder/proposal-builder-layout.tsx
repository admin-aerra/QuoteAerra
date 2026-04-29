import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Palette,
  Pencil,
  Save,
  Send,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { QuotationData } from '@/features/quotations/hooks/use-quotations'
import { CustomizationPanel } from './customization-panel'
import { DocumentPreview } from './document-preview'
import { EditorPanel } from './editor-panel'
import { SectionNavigator } from './section-navigator'
import { useBuilderSave } from './use-builder-save'
import { useBuilderStore } from './use-builder-store'

const BREAKPOINT = 1024

interface ProposalBuilderLayoutProps {
  quotation?: QuotationData
  isLoading: boolean
}

export function ProposalBuilderLayout({
  quotation,
  isLoading = true,
}: ProposalBuilderLayoutProps) {
  const navigate = useNavigate()
  const {
    document,
    leftPanelCollapsed,
    rightPanelCollapsed,
    isMobileView,
    setIsMobileView,
    loadQuotation,
  } = useBuilderStore()

  const [leftTab, setLeftTab] = useState<'structure' | 'design'>('structure')
  const { isSaving, saveDocument } = useBuilderSave()
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor')

  useEffect(() => {
    if (quotation) {
      loadQuotation(quotation)
    }
  }, [quotation, loadQuotation])

  const [leftCollapsibleOpen, setLeftCollapsibleOpen] =
    useState(!leftPanelCollapsed)
  const [rightCollapsibleOpen, setRightCollapsibleOpen] =
    useState(!rightPanelCollapsed)

  const { state: sidebarState, setOpen } = useSidebar()
  const isAppSidebarOpen = sidebarState === 'expanded'

  // Close app sidebar when entering builder
  useEffect(() => {
    setOpen(false)
  }, [setOpen])

  // Auto-close section editor when both app sidebar and left panel are open
  useEffect(() => {
    if (isAppSidebarOpen && leftCollapsibleOpen && rightCollapsibleOpen) {
      setRightCollapsibleOpen(false)
    }
  }, [isAppSidebarOpen, leftCollapsibleOpen, rightCollapsibleOpen])

  // Wrapper to prevent opening right panel when app sidebar + left panel are open
  const handleRightPanelChange = (open: boolean) => {
    if (open && isAppSidebarOpen && leftCollapsibleOpen) {
      return // Prevent opening
    }
    setRightCollapsibleOpen(open)
  }

  // Sync left panel state to store
  useEffect(() => {
    const { leftPanelCollapsed } = useBuilderStore.getState()
    if (leftPanelCollapsed !== !leftCollapsibleOpen) {
      useBuilderStore.setState({ leftPanelCollapsed: !leftCollapsibleOpen })
    }
  }, [leftCollapsibleOpen])

  // Sync right panel state to store
  useEffect(() => {
    const { rightPanelCollapsed } = useBuilderStore.getState()
    if (rightPanelCollapsed !== !rightCollapsibleOpen) {
      useBuilderStore.setState({ rightPanelCollapsed: !rightCollapsibleOpen })
    }
  }, [rightCollapsibleOpen])

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < BREAKPOINT)
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [setIsMobileView])

  const handleCancel = () => {
    navigate({ to: '/quotations' })
  }

  const handleSaveDraft = async () => {
    await saveDocument('draft')
  }

  const handleSend = async () => {
    await saveDocument('sent')
    navigate({ to: '/quotations' })
  }

  if (!document) {
    return (
      <div className='flex h-full items-center justify-center bg-background'>
        <div className='flex flex-col items-center gap-2 text-muted-foreground'>
          <div className='size-8 animate-spin rounded-full border-2 border-primary border-t-transparent' />
          <p className='text-xs font-medium'>Initializing workspace...</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <>
        {isMobileView ? (
          <div className='flex h-full flex-col bg-background'>
            {/* Mobile Header Skeleton */}
            <div className='flex items-center justify-between border-b bg-background px-4 py-2'>
              <div className='flex items-center gap-2'>
                <Skeleton className='size-8 w-8 rounded-md' />
                <Skeleton className='h-8 w-16 rounded-md' />
              </div>
              <div className='flex items-center gap-2'>
                <Skeleton className='h-8 w-20 rounded-md' />
                <Skeleton className='h-8 w-16 rounded-md' />
              </div>
            </div>
            <div className='flex flex-1 items-center justify-center'>
              <Skeleton className='h-4 w-32' />
            </div>
          </div>
        ) : (
          <div className='relative flex h-full flex-col overflow-hidden bg-background'>
            {/* Desktop Top Bar Skeleton */}
            <div className='z-40 flex items-center justify-between border-b bg-background/95 px-6 py-3'>
              <div className='flex items-center gap-4'>
                <Skeleton className='size-7 w-7 rounded-md' />
                <Skeleton className='h-6 w-px' />
                <div className='flex flex-col gap-1'>
                  <Skeleton className='h-3 w-24' />
                  <Skeleton className='h-4 w-32' />
                </div>
                <Skeleton className='h-6 w-px' />
                <Skeleton className='h-8 w-20 rounded-md' />
              </div>
              <div className='flex items-center gap-3'>
                <Skeleton className='h-8 w-24 rounded-md' />
                <Skeleton className='h-8 w-24 rounded-md' />
              </div>
            </div>
            <div className='relative flex flex-1 overflow-hidden'>
              {/* Left Sidebar Skeleton */}
              <div className='flex h-full w-80 border-r bg-muted/20'>
                <div className='flex flex-col items-center gap-4 border-r bg-muted/10 px-4.5 py-3'>
                  <Skeleton className='size-8 w-8 rounded-md' />
                  <Skeleton className='size-8 w-8 rounded-md' />
                  <Skeleton className='size-8 w-8 rounded-md' />
                </div>
                <div className='flex flex-1 flex-col border-r bg-background'>
                  <div className='flex h-12 items-center justify-between border-b bg-muted/10 px-6'>
                    <Skeleton className='h-4 w-20' />
                    <Skeleton className='h-5 w-8 rounded-full' />
                  </div>
                  <div className='flex-1 space-y-1.5 p-4'>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className='h-10 w-full rounded-lg' />
                    ))}
                  </div>
                  <div className='border-t p-4'>
                    <Skeleton className='h-10 w-full rounded-md' />
                  </div>
                </div>
              </div>
              {/* Center Preview Skeleton */}
              <div className='flex flex-1 flex-col overflow-hidden bg-muted/5'>
                <div className='flex h-12 shrink-0 items-center justify-between border-b bg-background px-4'>
                  <div className='flex items-center gap-3'>
                    <Skeleton className='h-6 w-28 rounded-md' />
                  </div>
                  <Skeleton className='h-8 w-24 rounded-md' />
                </div>
                <div className='custom-scrollbar flex-1 overflow-auto p-12'>
                  <Skeleton className='h-[297mm] w-[210mm] rounded-lg' />
                </div>
              </div>
              {/* Right Editor Skeleton */}
              <div className='flex h-full w-[480px] border-l bg-background'>
                <div className='flex-1'>
                  <div className='flex h-full flex-col'>
                    <div className='space-y-10 p-6'>
                      <div className='space-y-6'>
                        <div className='space-y-1'>
                          <Skeleton className='h-8 w-32' />
                          <Skeleton className='h-4 w-48' />
                        </div>
                        <Skeleton className='h-9 w-full max-w-md' />
                      </div>
                      <Skeleton className='h-px w-full' />
                      <div className='space-y-4'>
                        {Array.from({ length: 4 }).map((_, i) => (
                          <Skeleton key={i} className='h-24 w-full' />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className='flex w-12 flex-col items-center border-l bg-muted/20 py-4'>
                  <Skeleton className='size-8 w-8 rounded-md' />
                  <Skeleton className='mt-8 h-20 w-4 rounded-md' />
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      {isMobileView ? (
        <div className='flex h-full flex-col bg-background'>
          <div className='flex items-center justify-between border-b bg-background px-4 py-2'>
            <div className='flex items-center gap-2'>
              <SidebarTrigger variant='outline' className='size-8' />
              <Button
                variant='ghost'
                size='sm'
                onClick={handleCancel}
                className='h-8'
              >
                <X className='size-4' />
              </Button>
            </div>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={handleSaveDraft}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Save className='mr-1 size-4 animate-pulse' />
                ) : (
                  <Save className='mr-1 size-4' />
                )}
                Save as draft
              </Button>
              <Button size='sm' onClick={handleSend} disabled={isSaving}>
                <Send className='mr-1 size-4' />
                Sent
              </Button>
            </div>
          </div>
          <Tabs
            value={mobileTab}
            onValueChange={(v) => setMobileTab(v as 'editor' | 'preview')}
            className='flex flex-1 flex-col'
          >
            <TabsList className='h-12 w-full justify-between rounded-none border-b bg-background px-4'>
              <TabsTrigger
                value='editor'
                className='flex-1 gap-2 text-xs font-bold tracking-wider uppercase'
              >
                <Pencil className='size-3.5' />
                Edit
              </TabsTrigger>
              <TabsTrigger
                value='preview'
                className='flex-1 gap-2 text-xs font-bold tracking-wider uppercase'
              >
                <Eye className='size-3.5' />
                Preview
              </TabsTrigger>
            </TabsList>

            <TabsContent value='editor' className='m-0 flex-1 overflow-hidden'>
              <ScrollArea className='h-full'>
                <EditorPanel />
              </ScrollArea>
            </TabsContent>

            <TabsContent value='preview' className='m-0 flex-1 overflow-hidden'>
              <DocumentPreview />
            </TabsContent>
          </Tabs>
        </div>
      ) : (
        <div className='relative flex h-full flex-col overflow-hidden bg-background'>
          {/* Top Action Bar */}
          <div className='z-40 flex items-center justify-between border-b bg-background/95 px-6 py-3 backdrop-blur-md'>
            <div className='flex items-center gap-4'>
              <SidebarTrigger variant='outline' className='size-7' />
              <Separator orientation='vertical' className='h-6' />
              <div className='flex flex-col'>
                <span className='text-xs font-bold tracking-widest text-muted-foreground uppercase'>
                  Editing Quotation
                </span>
                <span className='text-sm font-semibold'>{document.title}</span>
              </div>

              <Separator orientation='vertical' className='h-6' />
              <Button
                variant='ghost'
                size='sm'
                onClick={handleCancel}
                className='gap-2'
              >
                <X className='size-4' />
                Cancel
              </Button>
            </div>

            <div className='flex items-center gap-3'>
              {isSaving && (
                <div className='flex items-center gap-2 rounded-full bg-blue-50/50 px-3 py-1 text-[10px] font-bold tracking-widest text-blue-600 uppercase dark:bg-blue-950/30 dark:text-blue-400'>
                  <div className='size-1.5 animate-pulse rounded-full bg-current' />
                  Saving...
                </div>
              )}
              <Button
                variant='outline'
                size='sm'
                onClick={handleSaveDraft}
                disabled={isSaving}
                className='min-w-24'
              >
                {isSaving ? (
                  <Save className='mr-2 size-4 animate-pulse' />
                ) : (
                  <Save className='mr-2 size-4' />
                )}
                Save as draft
              </Button>
              <Button
                size='sm'
                onClick={handleSend}
                disabled={isSaving}
                className='min-w-24 bg-primary'
              >
                <Send className='mr-2 size-4' />
                Sent
              </Button>
            </div>
          </div>

          <div className='relative flex flex-1 overflow-hidden'>
            {/* Left Sidebar: Controls & Navigator */}
            <Collapsible
              open={leftCollapsibleOpen}
              onOpenChange={setLeftCollapsibleOpen}
              className='h-full'
            >
              <div
                className={cn(
                  'flex h-full transition-all duration-300 ease-in-out',
                  leftCollapsibleOpen ? 'w-80' : 'w-17.5',
                  !leftCollapsibleOpen && ''
                )}
              >
                {/* Vertical Icon Bar */}
                <div className='flex flex-col items-center gap-4 border-r bg-muted/20 px-4.5 py-3'>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='size-8 hover:bg-muted'
                    >
                      {leftCollapsibleOpen ? (
                        <ChevronLeft className='size-4' />
                      ) : (
                        <ChevronRight className='size-4' />
                      )}
                    </Button>
                  </CollapsibleTrigger>

                  <Button
                     variant={leftTab === 'structure' ? 'secondary' : 'ghost'}
                     size='icon'
                     className={cn(
                       'size-8 transition-all',
                       leftTab === 'structure' && 'bg-background shadow-sm'
                     )}
                     onClick={() => {
                       setLeftTab('structure')
                       setLeftCollapsibleOpen(true)
                       // Close right panel if app sidebar is open
                       if (isAppSidebarOpen) {
                         setRightCollapsibleOpen(false)
                       }
                     }}
                     title='Document Structure'
                   >
                     <Layers className='size-4' />
                   </Button>
 
                   <Button
                     variant={leftTab === 'design' ? 'secondary' : 'ghost'}
                     size='icon'
                     className={cn(
                       'size-8 transition-all',
                       leftTab === 'design' && 'bg-background shadow-sm'
                     )}
                     onClick={() => {
                       setLeftTab('design')
                       setLeftCollapsibleOpen(true)
                       // Close right panel if app sidebar is open
                       if (isAppSidebarOpen) {
                         setRightCollapsibleOpen(false)
                       }
                     }}
                     title='Branding & Design'
                   >
                     <Palette className='size-4' />
                   </Button>
                </div>

                {/* Expanded Content */}
                <CollapsibleContent
                  className={cn(
                    'flex-1 overflow-hidden transition-all duration-300',
                    leftCollapsibleOpen ? 'w-60' : 'w-12'
                  )}
                >
                  <div className='flex h-full w-full flex-col border-r bg-background'>
                    <ScrollArea className='flex-1'>
                      {leftTab === 'structure' ? (
                        <SectionNavigator />
                      ) : (
                        <CustomizationPanel />
                      )}
                    </ScrollArea>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>

            {/* Center: Main Preview (Large & Centered) */}
            <div className='flex-1 overflow-hidden bg-muted/5'>
              <DocumentPreview />
            </div>

            {/* Right Sidebar: Editor Panel */}
            <Collapsible
              open={rightCollapsibleOpen}
              onOpenChange={handleRightPanelChange}
              className='h-full'
            >
              <div
                className={cn(
                  'flex h-full transition-all duration-300 ease-in-out',
                  rightCollapsibleOpen ? 'w-[610px]' : 'w-12',
                  rightCollapsibleOpen && 'border-l'
                )}
              >
                {/* Expanded Editor */}
                <CollapsibleContent className='flex-1 overflow-hidden transition-all duration-300'>
                  <div className='flex h-full w-full flex-col bg-background'>
                    <ScrollArea className='custom-scrollbar flex-1'>
                      <EditorPanel />
                    </ScrollArea>
                  </div>
                </CollapsibleContent>

                {/* Toggle Tab */}
                <div className='flex w-12 flex-col items-center border-l bg-muted/20 py-4'>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='size-8 hover:bg-muted'
                    >
                      {rightCollapsibleOpen ? (
                        <ChevronRight className='size-4' />
                      ) : (
                        <ChevronLeft className='size-4' />
                      )}
                    </Button>
                  </CollapsibleTrigger>

                  <div className='mt-8 flex-1 text-[10px] font-black tracking-[0.3em] text-muted-foreground uppercase opacity-50 select-none [writing-mode:vertical-rl]'>
                    Section Editor
                  </div>
                </div>
              </div>
            </Collapsible>
          </div>
        </div>
      )}
    </>
  )
}
