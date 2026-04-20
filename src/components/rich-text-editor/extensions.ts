import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import { type Extension } from '@tiptap/react'

export const getExtensions = (placeholder?: string): Extension[] => [
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3],
    },
  }),
  Underline,
  Link.configure({
    openOnClick: false,
    HTMLAttributes: {
      class: 'text-primary underline underline-offset-4 hover:text-primary/80 transition-colors cursor-pointer',
    },
  }),
  Placeholder.configure({
    placeholder: ({ node }) => {
      if (node.type.name === 'heading') {
        return `Heading ${node.attrs.level}`
      }
      return placeholder || 'Write something amazing...'
    },
  }),
  TextAlign.configure({
    types: ['heading', 'paragraph'],
  }),
] as any
