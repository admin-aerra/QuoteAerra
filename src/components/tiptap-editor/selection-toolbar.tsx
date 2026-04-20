'use client'

import React, { useCallback, useState } from 'react'
import { type useEditor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Link as LinkIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface ToolbarButtonProps {
  onClick: () => void
  isActive?: boolean
  children: React.ReactNode
  disabled?: boolean
}

function ToolbarButton({
  onClick,
  isActive = false,
  children,
  disabled = false,
}: ToolbarButtonProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      disabled={disabled}
      className={`flex size-8 items-center justify-center rounded transition-colors hover:bg-muted ${
        isActive ? 'bg-muted text-primary' : 'text-muted-foreground'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      {children}
    </button>
  )
}

interface SelectionToolbarProps {
  editor: ReturnType<typeof useEditor>
}

export const SelectionToolbar = ({ editor }: SelectionToolbarProps) => {
  const [linkUrl, setLinkUrl] = useState('')
  const [showLinkInput, setShowLinkInput] = useState(false)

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

  return (
    <div className='flex items-center gap-0.5 rounded-md border bg-popover p-1 shadow-xl'>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
      >
        <Bold className='size-4' />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
      >
        <Italic className='size-4' />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        isActive={editor.isActive('underline')}
      >
        <UnderlineIcon className='size-4' />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive('strike')}
      >
        <Strikethrough className='size-4' />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive('code')}
      >
        <Code className='size-4' />
      </ToolbarButton>

      <Separator orientation='vertical' className='mx-1 h-6' />

      {showLinkInput ? (
        <div className='flex items-center gap-1'>
          <input
            type='url'
            placeholder='Paste link...'
            className='h-8 w-48 rounded-sm border bg-background px-2 text-sm outline-none focus:ring-1 focus:ring-primary'
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSetLink()
              if (e.key === 'Escape') setShowLinkInput(false)
            }}
            autoFocus
          />
          <Button
            size='sm'
            variant='ghost'
            className='h-8'
            onClick={handleSetLink}
          >
            Save
          </Button>
        </div>
      ) : (
        <ToolbarButton
          onClick={() => setShowLinkInput(true)}
          isActive={editor.isActive('link')}
        >
          <LinkIcon className='size-4' />
        </ToolbarButton>
      )}
    </div>
  )
}
