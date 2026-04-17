import React, { useCallback, useMemo, useState, useEffect } from 'react'
import isHotkey from 'is-hotkey'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Type,
  Underline,
} from 'lucide-react'
import {
  createEditor,
  type Descendant,
  Transforms,
  Element as SlateElement,
  Editor,
} from 'slate'
import { withHistory } from 'slate-history'
import { Slate, Editable, withReact, useSlate } from 'slate-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'
import { CustomElement } from './slate-types'

const HOTKEYS: Record<string, string> = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
}

const LIST_TYPES = ['numbered-list', 'bulleted-list']
const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify']

interface NarrativeEditorProps {
  section: ProposalSection<'about' | 'terms'>
}

const VARIABLES = [
  { label: 'Client Name', value: '{{client_name}}' },
  { label: 'Project Title', value: '{{project_title}}' },
  { label: 'Issue Date', value: '{{issue_date}}' },
]

export const deserializeHtml = (el: HTMLElement | ChildNode): any => {
  if (el.nodeType === 3) {
    return el.textContent === '\n' ? null : { text: el.textContent }
  } else if (el.nodeType !== 1) {
    return null
  }

  const nodeName = el.nodeName
  let children = Array.from(el.childNodes)
    .map(deserializeHtml)
    .flat()
    .filter(Boolean)

  if (children.length === 0) {
    children = [{ text: '' }]
  }

  const element = el as HTMLElement
  const style = element.getAttribute('style') || ''
  let align = 'left'
  if (style.includes('text-align: center')) align = 'center'
  if (style.includes('text-align: right')) align = 'right'

  switch (nodeName) {
    case 'BODY':
      return children
    case 'BR':
      return { text: '\n' }
    case 'P':
      return { type: 'paragraph', align, children }
    case 'H1':
      return { type: 'heading-one', align, children }
    case 'H2':
      return { type: 'heading-two', align, children }
    case 'H3':
      return { type: 'heading-three', align, children }
    case 'UL':
      return { type: 'bulleted-list', children }
    case 'OL':
      return { type: 'numbered-list', children }
    case 'LI':
      return { type: 'list-item', children }
    case 'STRONG':
    case 'B':
      return children.map((c: any) => ({ ...c, bold: true }))
    case 'EM':
    case 'I':
      return children.map((c: any) => ({ ...c, italic: true }))
    case 'U':
      return children.map((c: any) => ({ ...c, underline: true }))
    default:
      return children
  }
}

const getInitialValue = (content: string): Descendant[] => {
  if (!content) {
    return [{ type: 'paragraph', children: [{ text: '' }] }]
  }

  try {
    const parsed = JSON.parse(content)
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].type) {
      return parsed
    }
  } catch (e) {
    // If not JSON, try to parse as HTML
    try {
      const parsedHtml = new DOMParser().parseFromString(content, 'text/html')
      const deserialized = deserializeHtml(parsedHtml.body)
      if (Array.isArray(deserialized) && deserialized.length > 0) {
        return deserialized
      }
    } catch (err) {
      console.error('Error parsing HTML content', err)
    }
  }

  return [{ type: 'paragraph', children: [{ text: content }] }]
}

const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(
    editor,
    format,
    TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type'
  )
  const isList = LIST_TYPES.includes(format)

  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes(n.type) &&
      !TEXT_ALIGN_TYPES.includes(format),
    split: true,
  })

  let newProperties: Partial<SlateElement>
  if (TEXT_ALIGN_TYPES.includes(format)) {
    newProperties = {
      align: isActive ? undefined : format,
    }
  } else {
    newProperties = {
      type: isActive ? 'paragraph' : isList ? 'list-item' : format,
    } as any
  }
  Transforms.setNodes<SlateElement>(editor, newProperties)

  if (!isActive && isList) {
    const block = { type: format, children: [] } as any
    Transforms.wrapNodes(editor, block)
  }
}

const toggleMark = (editor: Editor, format: string) => {
  const isActive = isMarkActive(editor, format)
  if (isActive) {
    Editor.removeMark(editor, format)
  } else {
    Editor.addMark(editor, format, true)
  }
}

const isBlockActive = (editor: Editor, format: string, blockType = 'type') => {
  const { selection } = editor
  if (!selection) return false

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: (n) =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        (n as any)[blockType] === format,
    })
  )

  return !!match
}

const isMarkActive = (editor: Editor, format: string) => {
  const marks = Editor.marks(editor) as Record<string, boolean> | null
  return marks ? marks[format] === true : false
}

const BlockButton = ({
  format,
  icon: Icon,
  tooltip,
}: {
  format: string
  icon: any
  tooltip?: string
}) => {
  const editor = useSlate()
  return (
    <Button
      variant={
        isBlockActive(
          editor,
          format,
          TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type'
        )
          ? 'secondary'
          : 'ghost'
      }
      size='icon'
      className='size-8'
      onMouseDown={(event) => {
        event.preventDefault()
        toggleBlock(editor, format)
      }}
      title={tooltip}
    >
      <Icon className='size-4' />
    </Button>
  )
}

const MarkButton = ({
  format,
  icon: Icon,
  tooltip,
}: {
  format: string
  icon: any
  tooltip?: string
}) => {
  const editor = useSlate()
  return (
    <Button
      variant={isMarkActive(editor, format) ? 'secondary' : 'ghost'}
      size='icon'
      className='size-8'
      onMouseDown={(event) => {
        event.preventDefault()
        toggleMark(editor, format)
      }}
      title={tooltip}
    >
      <Icon className='size-4' />
    </Button>
  )
}

export function NarrativeEditor({ section }: NarrativeEditorProps) {
  const { updateSection } = useBuilderStore()
  const { data } = section

  const editor = useMemo(() => withHistory(withReact(createEditor())), [])

  const [content, setContent] = useState<Descendant[]>(() =>
    getInitialValue(data.content)
  )

  // Update content if external data changes (e.g. loaded new proposal)
  useEffect(() => {
    const newContent = getInitialValue(data.content)
    if (JSON.stringify(newContent) !== JSON.stringify(content)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setContent(newContent)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.content])

  const renderElement = useCallback((props: any) => {
    const style = { textAlign: props.element.align }
    switch (props.element.type) {
      case 'bulleted-list':
        return (
          <ul style={style} className='list-disc pl-4' {...props.attributes}>
            {props.children}
          </ul>
        )
      case 'heading-one':
        return (
          <h1
            style={style}
            className='mt-4 mb-2 text-3xl font-bold'
            {...props.attributes}
          >
            {props.children}
          </h1>
        )
      case 'heading-two':
        return (
          <h2
            style={style}
            className='mt-3 mb-2 text-2xl font-bold'
            {...props.attributes}
          >
            {props.children}
          </h2>
        )
      case 'heading-three':
        return (
          <h3
            style={style}
            className='mt-2 mb-1 text-xl font-bold'
            {...props.attributes}
          >
            {props.children}
          </h3>
        )
      case 'list-item':
        return (
          <li style={style} {...props.attributes}>
            {props.children}
          </li>
        )
      case 'numbered-list':
        return (
          <ol style={style} className='list-decimal pl-4' {...props.attributes}>
            {props.children}
          </ol>
        )
      default:
        return (
          <p style={style} className='mb-2' {...props.attributes}>
            {props.children}
          </p>
        )
    }
  }, [])

  const renderLeaf = useCallback((props: any) => {
    let { children } = props
    if (props.leaf.bold) children = <strong>{children}</strong>
    if (props.leaf.italic) children = <em>{children}</em>
    if (props.leaf.underline) children = <u>{children}</u>
    return <span {...props.attributes}>{children}</span>
  }, [])

  return (
    <div className='flex flex-col rounded-md border bg-background'>
      <Slate
        editor={editor}
        initialValue={content}
        onChange={(value) => {
          setContent(value)
          const isAstChange = editor.operations.some(
            (op) => 'set_selection' !== op.type
          )
          if (isAstChange) {
            updateSection(section.id, { content: JSON.stringify(value) })
          }
        }}
      >
        {/* Toolbar */}
        <div className='flex flex-wrap items-center gap-1 border-b bg-muted/5 p-1'>
          <MarkButton format='bold' icon={Bold} tooltip='Bold' />
          <MarkButton format='italic' icon={Italic} tooltip='Italic' />
          <MarkButton format='underline' icon={Underline} tooltip='Underline' />

          <Separator orientation='vertical' className='mx-1 h-6' />

          <BlockButton format='left' icon={AlignLeft} tooltip='Align Left' />
          <BlockButton
            format='center'
            icon={AlignCenter}
            tooltip='Align Center'
          />
          <BlockButton format='right' icon={AlignRight} tooltip='Align Right' />

          <Separator orientation='vertical' className='mx-1 h-6' />

          <BlockButton
            format='bulleted-list'
            icon={List}
            tooltip='Bullet List'
          />
          <BlockButton
            format='numbered-list'
            icon={ListOrdered}
            tooltip='Ordered List'
          />

          <Separator orientation='vertical' className='mx-1 h-6' />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='sm' className='h-8 gap-2 px-2'>
                <Type className='size-4' />
                <span className='text-xs font-medium'>Variables</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='w-48'>
              <DropdownMenuLabel className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                Insert Placeholder
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {VARIABLES.map((v) => (
                <DropdownMenuItem
                  key={v.value}
                  onClick={() => {
                    editor.insertText(v.value)
                  }}
                >
                  <div className='flex flex-col gap-0.5'>
                    <span className='text-sm font-medium'>{v.label}</span>
                    <span className='font-mono text-[10px] text-muted-foreground'>
                      {v.value}
                    </span>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Editable
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder='Write something amazing...'
          spellCheck
          autoFocus
          onKeyDown={(event) => {
            for (const hotkey in HOTKEYS) {
              if (isHotkey(hotkey, event as any)) {
                event.preventDefault()
                const mark = HOTKEYS[hotkey]
                toggleMark(editor, mark)
              }
            }
          }}
          className='prose prose-sm dark:prose-invert min-h-[200px] max-w-none cursor-text p-4 focus:outline-none'
        />
      </Slate>
    </div>
  )
}
