'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { type Editor } from '@tiptap/react'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlignVerticalSpaceAround,
  Bold,
  ChevronDown,
  Code,
  Italic,
  Link,
  List,
  ListOrdered,
  PaintBucket,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'

interface RichToolbarProps {
  editor: Editor
}

interface ToolButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  children: React.ReactNode
  title?: string
}

const ToolButton = React.forwardRef<HTMLButtonElement, ToolButtonProps>(
  (
    { onClick, isActive = false, disabled = false, children, title, ...props },
    ref
  ) => (
    <button
      ref={ref}
      type='button'
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex h-9 w-9 min-w-[36px] items-center justify-center rounded transition-colors hover:bg-muted md:h-8 md:w-8 md:min-w-8 ${
        isActive ? 'bg-muted text-primary' : 'text-muted-foreground'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      {...props}
    >
      {children}
    </button>
  )
)
ToolButton.displayName = 'ToolButton'

const HIGHLIGHT_COLORS = [
  { label: 'Yellow', value: '#FEF3C7', name: 'yellow' },
  { label: 'Green', value: '#D1FAE5', name: 'green' },
  { label: 'Blue', value: '#DBEAFE', name: 'blue' },
  { label: 'Pink', value: '#FCE7F3', name: 'pink' },
  { label: 'Purple', value: '#EDE9FE', name: 'purple' },
  { label: 'Orange', value: '#FFEDD5', name: 'orange' },
  { label: 'Red', value: '#FEE2E2', name: 'red' },
  { label: 'Gray', value: '#E5E7EB', name: 'gray' },
]

const COLOR_MAP: Record<string, string> = {
  yellow: '#FEF3C7',
  green: '#D1FAE5',
  blue: '#DBEAFE',
  pink: '#FCE7F3',
  purple: '#EDE9FE',
  orange: '#FFEDD5',
  red: '#FEE2E2',
  gray: '#E5E7EB',
}

function hexToColorName(hex: string): string | null {
  for (const [name, value] of Object.entries(COLOR_MAP)) {
    if (value.toLowerCase() === hex.toLowerCase()) return name
  }
  return null
}

const LINE_HEIGHT_OPTIONS = [
  { label: '1.0', value: '1' },
  { label: '1.25', value: '1.25' },
  { label: '1.5', value: '1.5' },
  { label: '1.75', value: '1.75' },
  { label: '2.0', value: '2' },
  { label: '2.5', value: '2.5' },
  { label: '3.0', value: '3' },
]

function getActiveLineHeight(editor: Editor): string | null {
  const node = editor.state.selection.$anchor.parent
  return node.attrs.lineHeight || null
}

export function RichToolbar({ editor }: RichToolbarProps) {
  const [linkUrl, setLinkUrl] = useState('')
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [, setUpdateTrigger] = useState(0)
  const linkInputRef = useRef<HTMLInputElement>(null)

  const handleHighlight = useCallback(
    (color: string) => {
      const isActive = editor.isActive('highlight', { color })
      if (isActive) {
        editor.chain().focus().unsetMark('highlight').run()
      } else {
        editor.chain().focus().setMark('highlight', { color }).run()
      }
    },
    [editor]
  )

  const getActiveHighlightColor = useCallback((): string | null => {
    const attrs = editor.getAttributes('highlight')
    if (attrs.color) {
      return hexToColorName(attrs.color)
    }
    return null
  }, [editor])

  useEffect(() => {
    if (showLinkInput && linkInputRef.current) {
      linkInputRef.current.focus()
    }
  }, [showLinkInput])

  useEffect(() => {
    if (!editor) return

    const handleUpdate = () => {
      setUpdateTrigger((prev) => prev + 1)
    }

    editor.on('selectionUpdate', handleUpdate)
    editor.on('transaction', handleUpdate)

    return () => {
      editor.off('selectionUpdate', handleUpdate)
      editor.off('transaction', handleUpdate)
    }
  }, [editor])

  const handleSetLink = useCallback(() => {
    if (!editor) return

    if (linkUrl) {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: linkUrl })
        .run()
    } else {
      editor.chain().focus().unsetLink().run()
    }
    setShowLinkInput(false)
    setLinkUrl('')
  }, [editor, linkUrl])

  if (!editor) return null

  const activeHighlight = getActiveHighlightColor()

  return (
    <div className='flex h-full w-full flex-wrap items-center gap-x-1 gap-y-0.5 rounded-lg bg-background px-2 py-2 md:px-3 md:py-1.5'>
      {/* Heading Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            size='sm'
            className='h-9 min-w-[80px] px-2 text-sm font-medium md:h-8'
          >
            <span>Normal</span>
            <ChevronDown className='ms-1 size-3' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-40'>
          <DropdownMenuItem
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            Normal
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            Heading 1
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            Heading 2
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            Heading 3
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Undo/Redo */}
      <ToolButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title='Undo (Ctrl+Z)'
      >
        <Undo2 className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title='Redo (Ctrl+Y)'
      >
        <Redo2 className='size-4' />
      </ToolButton>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Text Formatting */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
        title='Bold'
      >
        <Bold className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        title='Italic'
      >
        <Italic className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        isActive={editor.isActive('underline')}
        title='Underline'
      >
        <Underline className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive('strike')}
        title='Strikethrough'
      >
        <Strikethrough className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive('code')}
        title='Code'
      >
        <Code className='size-4' />
      </ToolButton>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Highlight Colors */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type='button'
            title='Highlight'
            className='flex h-9 w-9 items-center justify-center rounded transition-colors hover:bg-muted md:h-8 md:w-8'
          >
            <PaintBucket className='size-4 text-muted-foreground' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-40'>
          <div className='flex flex-wrap gap-2 p-2'>
            {HIGHLIGHT_COLORS.map((color) => {
              const isColorActive = activeHighlight === color.name
              return (
                <button
                  key={color.name}
                  onClick={() => handleHighlight(COLOR_MAP[color.name])}
                  className={`size-8 rounded border-2 transition-all hover:border-primary ${
                    isColorActive
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.label}
                />
              )
            })}
            <button
              onClick={() =>
                editor.chain().focus().unsetMark('highlight').run()
              }
              className='flex size-8 items-center justify-center rounded border-2 border-gray-300 text-xs font-medium text-gray-500 hover:border-primary'
              title='Clear Highlight'
            >
              ✕
            </button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Lists */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        title='Bullet List'
      >
        <List className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        title='Numbered List'
      >
        <ListOrdered className='size-4' />
      </ToolButton>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Alignment */}
      <ToolButton
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        isActive={editor.isActive({ textAlign: 'left' })}
        title='Align Left'
      >
        <AlignLeft className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        isActive={editor.isActive({ textAlign: 'center' })}
        title='Align Center'
      >
        <AlignCenter className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        isActive={editor.isActive({ textAlign: 'right' })}
        title='Align Right'
      >
        <AlignRight className='size-4' />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
        isActive={editor.isActive({ textAlign: 'justify' })}
        title='Justify'
      >
        <AlignJustify className='size-4' />
      </ToolButton>

      {/* Line Height */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type='button'
            title='Line Height'
            className='flex h-9 w-9 items-center justify-center rounded transition-colors hover:bg-muted md:h-8 md:w-8'
          >
            <AlignVerticalSpaceAround className='size-4 text-muted-foreground' />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-32'>
          {LINE_HEIGHT_OPTIONS.map((option) => {
            const isActive = getActiveLineHeight(editor) === option.value
            return (
              <DropdownMenuItem
                key={option.value}
                onClick={() =>
                  editor.chain().focus().setLineHeight(option.value).run()
                }
                className={isActive ? 'bg-accent' : ''}
              >
                {option.label}
              </DropdownMenuItem>
            )
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => editor.chain().focus().unsetLineHeight().run()}
          >
            Reset
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Blockquote */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        title='Quote'
      >
        <Quote className='size-4' />
      </ToolButton>

      <Separator orientation='vertical' className='h-6 shrink-0' />

      {/* Link */}
      {showLinkInput ? (
        <div className='flex items-center gap-1'>
          <input
            ref={linkInputRef}
            type='url'
            placeholder='Paste link...'
            className='h-9 w-48 rounded-sm border bg-background px-2 text-sm outline-none focus:ring-1 focus:ring-primary md:h-8'
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSetLink()
              if (e.key === 'Escape') setShowLinkInput(false)
            }}
          />
          <Button
            size='sm'
            variant='ghost'
            className='h-9 md:h-8'
            onClick={handleSetLink}
          >
            Save
          </Button>
        </div>
      ) : (
        <ToolButton
          onClick={() => setShowLinkInput(true)}
          isActive={editor.isActive('link')}
          title='Insert Link'
        >
          <Link className='size-4' />
        </ToolButton>
      )}
    </div>
  )
}
