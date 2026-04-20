import { useEditor, EditorContent, type JSONContent } from '@tiptap/react'
import { Toolbar } from './toolbar'
import { getExtensions } from './extensions'
import { useEffect, useMemo } from 'react'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
  value?: JSONContent | string
  onChange?: (value: JSONContent) => void
  onHTMLChange?: (html: string) => void
  placeholder?: string
  className?: string
  contentClassName?: string
  editable?: boolean
  minHeight?: string
}

export function RichTextEditor({
  value,
  onChange,
  onHTMLChange,
  placeholder,
  className,
  contentClassName,
  editable = true,
  minHeight = '150px',
}: RichTextEditorProps) {
  const extensions = useMemo(() => getExtensions(placeholder), [placeholder])

  const editor = useEditor({
    extensions,
    content: value,
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getJSON())
      onHTMLChange?.(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm dark:prose-invert max-w-none focus:outline-none p-4',
          contentClassName
        ),
        style: `min-height: ${minHeight};`,
      },
    },
  }, [extensions]) // Re-initialize editor if extensions change (e.g. placeholder)

  // Update content if value changes externally
  useEffect(() => {
    if (editor && value !== undefined) {
      const currentContent = JSON.stringify(editor.getJSON())
      const nextContent = typeof value === 'string' ? value : JSON.stringify(value)
      
      if (currentContent !== nextContent) {
        editor.commands.setContent(value, false)
      }
    }
  }, [editor, value])

  // Update editable state
  useEffect(() => {
    if (editor) {
      editor.setEditable(editable)
    }
  }, [editor, editable])

  return (
    <div
      className={cn(
        'flex flex-col w-full rounded-md border bg-background transition-colors focus-within:ring-1 focus-within:ring-ring',
        !editable && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {editable && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  )
}
