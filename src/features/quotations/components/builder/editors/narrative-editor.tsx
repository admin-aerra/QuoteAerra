import { useMemo } from 'react'
import { RichTextEditor } from '@/components/tiptap-editor'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface NarrativeEditorProps {
  section: ProposalSection<'about' | 'terms'>
}

export function NarrativeEditor({ section }: NarrativeEditorProps) {
  const { document, updateSection } = useBuilderStore()
  const { data } = section

  const spacing = document?.theme.spacing || 'standard'

  const contentClassName = useMemo(() => {
    return [
      'prose max-w-none font-(family-name:--p-body-font) prose-p:leading-relaxed',
      spacing === 'compact' &&
        '-my-2 prose-sm prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-2.5',
      spacing === 'standard' &&
        '-my-1 prose-base prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-0.5',
      spacing === 'spacious' &&
        '-my-1.5 prose-lg prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-base prose-h6:text-base prose-li:-m-1',
    ]
      .filter(Boolean)
      .join(' ')
  }, [spacing])

  const themeStyles = useMemo(
    () => ({
      '--p-primary': document?.theme.primaryColor,
      '--p-secondary': document?.theme.secondaryColor,
      '--p-heading-font': document?.theme.headingFont,
      '--p-body-font': document?.theme.bodyFont,
    }),
    [document?.theme]
  )

  return (
    <div style={themeStyles as React.CSSProperties}>
      <RichTextEditor
        content={data.content}
        onChange={(html) => {
          updateSection(section.id, { content: html })
        }}
        placeholder='Write your content here...'
        contentClassName={contentClassName}
        showFixedToolbar={true}
        minHeight='600px'
      />
    </div>
  )
}

