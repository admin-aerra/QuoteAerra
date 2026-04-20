import { type BaseEditor } from 'slate'
import { type HistoryEditor } from 'slate-history'
import { type ReactEditor } from 'slate-react'

export type CustomElement =
  | { type: 'paragraph'; align?: string; children: CustomText[] }
  | { type: 'heading-one'; align?: string; children: CustomText[] }
  | { type: 'heading-two'; align?: string; children: CustomText[] }
  | { type: 'heading-three'; align?: string; children: CustomText[] }
  | { type: 'bulleted-list'; children: CustomText[] }
  | { type: 'numbered-list'; children: CustomText[] }
  | { type: 'list-item'; children: CustomText[] }

export type CustomText = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
}

declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor & HistoryEditor
    Element: CustomElement
    Text: CustomText
  }
}
