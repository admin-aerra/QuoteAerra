'use client'

import React, { useState, useRef } from 'react'
import { type useEditor } from '@tiptap/react'
import {
  CheckSquare,
  List,
  ListOrdered,
  Minus,
  Quote,
  Search,
} from 'lucide-react'

export interface SlashCommandItem {
  title: string
  description: string
  icon: React.ReactNode
  shortcut?: string
  command: ({ editor }: { editor: ReturnType<typeof useEditor> }) => void
}

interface SlashCommandMenuProps {
  editor: ReturnType<typeof useEditor>
  show: boolean
  position: { top: number; left: number }
  onClose: () => void
  prevSlashPos: number
  searchQuery: string
  onSearchChange: (query: string) => void
  commands?: SlashCommandItem[]
}

const defaultCommands: SlashCommandItem[] = [
  {
    title: 'Text',
    description: 'Just start writing with plain text',
    icon: <span className='text-xs'>T</span>,
    command: ({ editor }) => editor?.chain().focus().setParagraph().run(),
  },
  {
    title: 'Heading 1',
    description: 'Big section heading',
    icon: <span className='text-xs font-bold'>H1</span>,
    shortcut: '#',
    command: ({ editor }) =>
      editor?.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    title: 'Heading 2',
    description: 'Medium section heading',
    icon: <span className='text-xs font-bold'>H2</span>,
    shortcut: '##',
    command: ({ editor }) =>
      editor?.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    title: 'Heading 3',
    description: 'Small section heading',
    icon: <span className='text-xs font-bold'>H3</span>,
    shortcut: '###',
    command: ({ editor }) =>
      editor?.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    title: 'Bullet List',
    description: 'Create a simple bullet list',
    icon: <List className='size-4' />,
    shortcut: '-',
    command: ({ editor }) => editor?.chain().focus().toggleBulletList().run(),
  },
  {
    title: 'Numbered List',
    description: 'Create a numbered list',
    icon: <ListOrdered className='size-4' />,
    shortcut: '1.',
    command: ({ editor }) => editor?.chain().focus().toggleOrderedList().run(),
  },
  {
    title: 'To-do',
    description: 'Track tasks with a to-do list',
    icon: <CheckSquare className='size-4' />,
    shortcut: '[]',
    command: ({ editor }) => editor?.chain().focus().toggleTaskList().run(),
  },
  {
    title: 'Quote',
    description: 'Capture a quote',
    icon: <Quote className='size-4' />,
    shortcut: '"',
    command: ({ editor }) => editor?.chain().focus().toggleBlockquote().run(),
  },
  {
    title: 'Divider',
    description: 'Separate content with a horizontal line',
    icon: <Minus className='size-4' />,
    shortcut: '---',
    command: ({ editor }) => editor?.chain().focus().setHorizontalRule().run(),
  },
]

const SlashCommandMenu = ({
  editor,
  show,
  position,
  prevSlashPos,
  searchQuery,
  onSearchChange,
  onClose,
  commands = defaultCommands,
}: SlashCommandMenuProps) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)

  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (!show) return null

  const menuHeight = 360
  const menuWidth = 280
  const viewportHeight =
    typeof window !== 'undefined' ? window.innerHeight : 800
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200

  const adjustedTop =
    position.top + menuHeight > viewportHeight
      ? position.top - menuHeight
      : position.top
  const adjustedLeft =
    position.left + menuWidth > viewportWidth
      ? position.left - menuWidth
      : position.left

  return (
    <div
      ref={menuRef}
      className='fixed z-50 w-[280px] overflow-hidden rounded-md border bg-popover shadow-xl'
      style={{ top: adjustedTop, left: adjustedLeft }}
    >
      <div className='flex items-center border-b px-3'>
        <Search className='me-2 h-4 w-4 shrink-0 text-muted-foreground' />
        <input
          type='text'
          placeholder='Filter...'
          className='flex h-10 w-full rounded-sm bg-transparent text-sm outline-none placeholder:text-muted-foreground'
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value)
            setSelectedIndex((prev) =>
              filteredCommands.length > 0
                ? Math.min(prev, filteredCommands.length - 1)
                : 0
            )
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              onClose()
            }
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation()
            }
          }}
          autoFocus
        />
      </div>
      <div className='max-h-[300px] overflow-y-auto p-1'>
        {filteredCommands.slice(0, 9).map((cmd, index) => (
          <button
            key={cmd.title}
            className={`relative flex w-full cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm outline-none select-none ${
              index === selectedIndex
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground'
            }`}
            onClick={() => {
              if (!editor) return
              const { view } = editor
              const { from } = view.state.selection
              const start = prevSlashPos
              view.dispatch(view.state.tr.deleteRange(start, from))
              cmd.command({ editor })
              onClose()
            }}
            onMouseEnter={() => setSelectedIndex(index)}
          >
            <div className='flex size-8 items-center justify-center rounded border bg-muted/50'>
              {cmd.icon}
            </div>
            <div className='ms-3 flex flex-col text-start'>
              <span className='text-sm font-medium'>{cmd.title}</span>
              <span className='text-xs text-muted-foreground'>
                {cmd.description}
              </span>
            </div>
            {cmd.shortcut && (
              <span className='ms-auto font-mono text-xs text-muted-foreground'>
                {cmd.shortcut}
              </span>
            )}
          </button>
        ))}
      </div>
      {filteredCommands.length === 0 && (
        <div className='p-4 text-center text-sm text-muted-foreground'>
          No results found.
        </div>
      )}
    </div>
  )
}

export { SlashCommandMenu, defaultCommands as slashCommands }
