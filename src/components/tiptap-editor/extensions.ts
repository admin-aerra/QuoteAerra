import CharacterCount from '@tiptap/extension-character-count'
import DragHandle from '@tiptap/extension-drag-handle'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Underline from '@tiptap/extension-underline'
import type { Extension } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

const LineHeight = TextStyleKit.extend({
  addAttributes() {
    return {
      lineHeight: {
        default: null,
        parseHTML: (element: HTMLElement) => element.style.lineHeight || null,
        renderHTML: (attributes: Record<string, unknown>) => {
          if (!attributes.lineHeight) return {}
          return { style: `line-height: ${attributes.lineHeight}` }
        },
      },
    }
  },
  addCommands() {
    interface TiptapCommands {
      updateAttributes: (
        type: string,
        attrs: Record<string, unknown>
      ) => boolean
    }
    return {
      setLineHeight:
        (lineHeight: string) =>
        ({ commands }: { commands: unknown }) => {
          return (commands as TiptapCommands).updateAttributes('textStyle', {
            lineHeight,
          })
        },
      unsetLineHeight:
        () =>
        ({ commands }: { commands: unknown }) => {
          return (commands as TiptapCommands).updateAttributes('textStyle', {
            lineHeight: null,
          })
        },
    } as unknown as Record<string, unknown>
  },
})

export const getDefaultExtensions = (options?: {
  placeholder?: string
  headingLevels?: [1, 2, 3]
  limit?: number
}): Extension[] => {
  const { placeholder, headingLevels = [1, 2, 3], limit } = options || {}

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
    TextAlign.configure({
      types: ['heading', 'paragraph'],
    }),
    Highlight.configure({
      multicolor: true,
    }),
    LineHeight,
    CharacterCount.configure({
      limit,
    }),
  ] as unknown as Extension[]
}
