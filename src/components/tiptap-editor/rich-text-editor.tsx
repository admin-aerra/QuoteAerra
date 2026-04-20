'use client'

import { useEffect, useState, useRef, useMemo } from 'react'
import { EditorContent, useEditor, type Extension } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import { cn } from '@/lib/utils'
import { getDefaultExtensions } from './extensions'
import { SelectionToolbar } from './selection-toolbar'
import {
  SlashCommandMenu,
  slashCommands,
  type SlashCommandItem,
} from './slash-command-menu'

export interface RichTextEditorProps {
  content?: string
  onChange?: (html: string) => void
  placeholder?: string
  className?: string
  contentClassName?: string
  editable?: boolean
  minHeight?: string
  extensions?: Extension[]
  customCommands?: SlashCommandItem[]
  showBubbleMenu?: boolean
  showSlashMenu?: boolean
}

function getInitialContent(content: string): string {
  if (!content) {
    return ''
  }

  try {
    const parsed = JSON.parse(content)
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].type) {
      return convertSlateToHtml(parsed)
    }
  } catch {
    if (content.trim().startsWith('<')) {
      return content
    }
  }

  return `<p>${content}</p>`
}

interface SlateNode {
  type?: string
  text?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  align?: string
  children?: SlateNode[]
}

function convertSlateToHtml(nodes: SlateNode[]): string {
  return nodes
    .map((node) => {
      if (node.text !== undefined) {
        let text = node.text || ''
        if (node.bold) text = `<strong>${text}</strong>`
        if (node.italic) text = `<em>${text}</em>`
        if (node.underline) text = `<u>${text}</u>`
        return text
      }

      const children = node.children ? convertSlateToHtml(node.children) : ''
      const align = node.align ? ` style="text-align: ${node.align}"` : ''

      switch (node.type) {
        case 'paragraph':
          return `<p${align}>${children}</p>`
        case 'heading-one':
          return `<h1${align}>${children}</h1>`
        case 'heading-two':
          return `<h2${align}>${children}</h2>`
        case 'heading-three':
          return `<h3${align}>${children}</h3>`
        case 'bulleted-list':
          return `<ul>${children}</ul>`
        case 'numbered-list':
          return `<ol>${children}</ol>`
        case 'list-item':
          return `<li>${children}</li>`
        default:
          return `<p>${children}</p>`
      }
    })
    .join('')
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
  customCommands,
  showBubbleMenu = true,
  showSlashMenu = true,
}: RichTextEditorProps) => {
  const [showSlash, setShowSlash] = useState(false)
  const [slashMenuPos, setSlashMenuPos] = useState({ top: 0, left: 0 })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [prevSlashPos, setPrevSlashPos] = useState(0)
  const editorContentRef = useRef<HTMLDivElement>(null)

  const defaultExtensions = useMemo(
    () => getDefaultExtensions({ placeholder }),
    [placeholder]
  )

  const allExtensions = useMemo(() => {
    return extensions
      ? [...defaultExtensions, ...extensions]
      : defaultExtensions
  }, [extensions, defaultExtensions])

  const commands = customCommands || slashCommands

  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const editor = useEditor({
    extensions: allExtensions,
    content: getInitialContent(content || ''),
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
      if (showSlash) {
        const { from } = editor.state.selection
        const start = prevSlashPos
        if (start > 0 && from > start) {
          const text = editor.state.doc.textBetween(start, from)
          setSearchQuery(text.startsWith('/') ? text.slice(1) : text)
        }
      }
    },
    immediatelyRender: false,
    editorProps: {
      handleKeyDown: (view, event) => {
        if (showSlashMenu && event.key === '/' && !showSlash) {
          const { from } = view.state.selection
          setPrevSlashPos(from)
          const coords = view.coordsAtPos(from)
          setSlashMenuPos({ top: coords.bottom + 4, left: coords.left })
          setShowSlash(true)
          setSearchQuery('')
          return true
        }
        if (showSlash) {
          if (event.key === 'Escape') {
            setShowSlash(false)
            editorContentRef.current?.focus()
            return true
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            const maxIndex = Math.max(0, filteredCommands.length - 1)
            setSelectedIndex((prev) => (prev < maxIndex ? prev + 1 : 0))
            return true
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault()
            const maxIndex = Math.max(0, filteredCommands.length - 1)
            setSelectedIndex((prev) => (prev > 0 ? prev - 1 : maxIndex))
            return true
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            const cmd = filteredCommands[selectedIndex]
            if (cmd && editor) {
              cmd.command({ editor })
              setShowSlash(false)
            }
            return true
          }
          if (event.key === 'Backspace' && searchQuery === '') {
            setShowSlash(false)
            return false
          }
        }
        return false
      },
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

  return (
    <div className={cn('relative w-full min-w-fit', className)}>
      {showBubbleMenu && (
        <BubbleMenu editor={editor} className='z-50'>
          <SelectionToolbar editor={editor} />
        </BubbleMenu>
      )}

      <EditorContent
        ref={editorContentRef}
        editor={editor}
        className={cn(
          'prose prose-xl max-w-none cursor-text rounded-lg border border-secondary',
          contentClassName
        )}
        style={{ minHeight }}
      />

      {showSlashMenu && (
        <SlashCommandMenu
          editor={editor}
          show={showSlash}
          position={slashMenuPos}
          onClose={() => setShowSlash(false)}
          prevSlashPos={prevSlashPos}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          commands={commands}
        />
      )}
    </div>
  )
}

RichTextEditor.displayName = 'RichTextEditor'

export { RichTextEditor, SelectionToolbar, SlashCommandMenu }
