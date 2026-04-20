import { RichTextEditor } from '@/components/tiptap-editor'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface NarrativeEditorProps {
  section: ProposalSection<'about' | 'terms'>
}

export function NarrativeEditor({ section }: NarrativeEditorProps) {
  const { updateSection } = useBuilderStore()
  const { data } = section

  return (
    <RichTextEditor
      content={data.content}
      onChange={(html) => {
        updateSection(section.id, { content: html })
      }}
      placeholder='Press / for commands, or start typing...'
      className='h-[60vh] w-full overflow-x-scroll'
      contentClassName='h-full w-full px-4'
    />
  )
}
