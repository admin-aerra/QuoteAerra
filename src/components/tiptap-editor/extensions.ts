import DragHandle from '@tiptap/extension-drag-handle'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Underline from '@tiptap/extension-underline'
import type { Extension } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

export const getDefaultExtensions = (options?: {
  placeholder?: string
  headingLevels?: [1, 2, 3]
}): Extension[] => {
  const { placeholder, headingLevels = [1, 2, 3] } = options || {}

  return [
    TextStyleKit,
    StarterKit.configure({
      heading: {
        levels: headingLevels,
      },
    }),
    Placeholder.configure({
      placeholder: placeholder || "Press '/' for commands, or start typing...",
      emptyEditorClass: 'is-editor-empty',
    }),
    Underline,
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'text-blue-500 underline cursor-pointer',
      },
    }),
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    DragHandle.configure({}),
  ] as unknown as Extension[]
}
