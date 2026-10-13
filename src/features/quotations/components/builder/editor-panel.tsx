import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ContactEditor } from './editors/contact-editor'
import { CoverPageEditor } from './editors/cover-page-editor'
import { NarrativeEditor } from './editors/narrative-editor'
import { PricingEditor } from './editors/pricing-editor'
import { ScopeEditor } from './editors/scope-editor'
import { TimelineEditor } from './editors/timeline-editor'
import type { ProposalSection } from './types'
import { useBuilderStore } from './use-builder-store'

export function EditorPanel() {
  const { document, activeSectionId, updateSectionLabel } = useBuilderStore()

  if (!document) return null

  const activeSection = document.sections.find((s) => s.id === activeSectionId)

  if (!activeSection) {
    return (
      <div className='flex h-full items-center justify-center p-12'>
        <div className='space-y-2 text-center'>
          <p className='text-sm font-bold tracking-widest text-muted-foreground uppercase'>
            No Section Active
          </p>
          <p className='text-xs text-muted-foreground/60'>
            Select a section from the left sidebar to start editing.
          </p>
        </div>
      </div>
    )
  }

  const renderEditor = () => {
    switch (activeSection.type) {
      case 'cover':
        return (
          <CoverPageEditor
            section={activeSection as ProposalSection<'cover'>}
          />
        )
      case 'about':
      case 'terms':
        return (
          <NarrativeEditor
            section={activeSection as ProposalSection<'about' | 'terms'>}
          />
        )
      case 'scope':
        return (
          <ScopeEditor section={activeSection as ProposalSection<'scope'>} />
        )
      case 'pricing':
        return (
          <PricingEditor
            section={activeSection as ProposalSection<'pricing'>}
          />
        )
      case 'timeline':
        return (
          <TimelineEditor
            section={activeSection as ProposalSection<'timeline'>}
          />
        )
      case 'contact':
        return (
          <ContactEditor
            section={activeSection as ProposalSection<'contact'>}
          />
        )
      default:
        return (
          <div className='rounded-xl border-2 border-dashed p-8 text-center text-muted-foreground'>
            Editor for <span className='font-bold'>{activeSection.type}</span>{' '}
            section is currently under development.
          </div>
        )
    }
  }

  return (
    <div className='animate-in space-y-10 p-6 duration-500 fade-in slide-in-from-bottom-4'>
      {/* Editor Header */}
      <div className='space-y-6'>
        <div className='flex items-center justify-between'>
          <div className='space-y-1'>
            <h2 className='text-3xl font-black tracking-tight capitalize'>
              {activeSection.label}
            </h2>
            <p className='text-sm text-muted-foreground'>
              Configure the content and layout for this proposal section.
            </p>
          </div>
        </div>

        <div className='grid max-w-md gap-4'>
          <div className='space-y-1.5'>
            <Label
              htmlFor='sectionLabel'
              className='text-[10px] font-black tracking-wider uppercase opacity-60'
            >
              Navigation Label
            </Label>
            <Input
              id='sectionLabel'
              value={activeSection.label}
              onChange={(e) =>
                updateSectionLabel(activeSection.id, e.target.value)
              }
              placeholder='e.g., About Us'
              className='h-9 bg-background/50 font-medium shadow-none transition-colors focus:bg-background'
            />
          </div>
        </div>
      </div>

      <Separator className='opacity-50' />

      {/* Dynamic Editor Content */}
      <div className='pb-20'>{renderEditor()}</div>
    </div>
  )
}
