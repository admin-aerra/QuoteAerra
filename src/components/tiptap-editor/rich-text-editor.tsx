'use client'

import { useEffect, useRef, useMemo } from 'react'
import { EditorContent, useEditor, type Extension } from '@tiptap/react'
import { cn } from '@/lib/utils'
import { getDefaultExtensions } from './extensions'
import { RichToolbar } from './rich-toolbar'
import { getInitialContent } from './slate-renderer'

export interface RichTextEditorProps {
  content?: string
  onChange?: (html: string) => void
  placeholder?: string
  className?: string
  contentClassName?: string
  editable?: boolean
  minHeight?: string
  extensions?: Extension[]
  showFixedToolbar?: boolean
  limit?: number
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  content,
  onChange,
  placeholder,
  className,
  contentClassName,
  editable = true,
  minHeight = '120px',
  extensions,
  showFixedToolbar = false,
  limit,
}: RichTextEditorProps) => {
  const editorContentRef = useRef<HTMLDivElement>(null)

  const defaultExtensions = useMemo(
    () => getDefaultExtensions({ placeholder, limit }),
    [placeholder, limit]
  )

  const allExtensions = useMemo(() => {
    return extensions
      ? [...defaultExtensions, ...extensions]
      : defaultExtensions
  }, [extensions, defaultExtensions])

  const editor = useEditor({
    extensions: allExtensions,
    content: getInitialContent(content || ''),
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
    },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          'focus:outline-none [&_img]:rounded-sm [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic',
          contentClassName
        ),
      },
    },
  })

  useEffect(() => {
    if (editor && content) {
      const currentContent = editor.getHTML()
      const newContent = getInitialContent(content)
      if (currentContent !== newContent) {
        editor.commands.setContent(newContent)
      }
    }
  }, [editor, content])

  useEffect(() => {
    if (editor) {
      editor.setEditable(editable)
    }
  }, [editor, editable])

  if (!editor) {
    return (
      <div className='flex min-h-[200px] items-center justify-center rounded-sm border bg-background'>
        <span className='text-sm text-muted-foreground'>Loading...</span>
      </div>
    )
  }

  const characterCount = editor.storage.characterCount.characters()

  return (
    <div
      className={cn(
        'relative h-full w-full rounded-lg border border-secondary',
        className
      )}
    >
      {showFixedToolbar && <RichToolbar editor={editor} />}

      <EditorContent
        ref={editorContentRef}
        editor={editor}
        className={cn(
          'prose-sm max-h-[60dvh] max-w-none cursor-text overflow-y-auto border-t border-secondary',
          contentClassName
        )}
        style={{ minHeight }}
      />

      {limit && (
        <div className='pointer-events-none absolute right-2 bottom-2'>
          <div
            className={cn(
              'rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-bold tabular-nums backdrop-blur-xs',
              characterCount >= limit
                ? 'text-destructive'
                : 'text-muted-foreground'
            )}
          >
            {characterCount} / {limit}
          </div>
        </div>
      )}
    </div>
  )
}

RichTextEditor.displayName = 'RichTextEditor'

export { RichTextEditor }
