import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface SlateNode {
  type?: string
  text?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strikethrough?: boolean
  code?: boolean
  highlight?: string
  align?: string
  href?: string
  children?: SlateNode[]
}

export interface ThemeConfig {
  paragraph?: string
  headingOne?: string
  headingTwo?: string
  headingThree?: string
  bulletedList?: string
  numberedList?: string
  listItem?: string
  blockQuote?: string
  highlight?: (color: string) => string
}

export function getInitialContent(content: string): string {
  if (!content) return ''
  try {
    const parsed = JSON.parse(content)
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].type) {
      return slateToHtml(parsed)
    }
  } catch {
    if (content.trim().startsWith('<')) return content
  }
  return `<p>${content}</p>`
}

function slateToHtml(nodes: SlateNode[]): string {
  return nodes.map(nodeToHtml).join('')
}

function nodeToHtml(node: SlateNode): string {
  if (node.text !== undefined) {
    let html = node.text || ''
    if (node.bold) html = `<strong>${html}</strong>`
    if (node.italic) html = `<em>${html}</em>`
    if (node.underline) html = `<u>${html}</u>`
    if (node.code) html = `<code>${html}</code>`
    if (node.strikethrough) html = `<s>${html}</s>`
    if (node.highlight)
      html = `<mark style="background:${node.highlight}">${html}</mark>`
    if (node.href) html = `<a href="${node.href}">${html}</a>`
    return html
  }

  const tag =
    node.type === 'heading-one'
      ? 'h1'
      : node.type === 'heading-two'
        ? 'h2'
        : node.type === 'heading-three'
          ? 'h3'
          : node.type === 'heading-four'
            ? 'h4'
            : node.type === 'heading-five'
              ? 'h5'
              : node.type === 'heading-six'
                ? 'h6'
                : node.type === 'bulleted-list'
                  ? 'ul'
                  : node.type === 'numbered-list'
                    ? 'ol'
                    : node.type === 'list-item'
                      ? 'li'
                      : node.type === 'block-quote'
                        ? 'blockquote'
                        : 'p'

  const children = node.children ? slateToHtml(node.children) : ''
  return `<${tag}>${children}</${tag}>`
}

export function convertHtmlToSlate(html: string): SlateNode[] {
  if (!html || typeof html !== 'string') return []

  const nodes: SlateNode[] = []
  const div = document.createElement('div')
  div.innerHTML = html.trim()

  function elementToSlateNode(element: Element): SlateNode {
    const tagName = element.nodeName.toLowerCase()
    const blockTags = [
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'ul',
      'ol',
      'li',
      'blockquote',
      'p',
      'div',
    ]
    const inlineTags = [
      'strong',
      'b',
      'em',
      'i',
      'u',
      'code',
      's',
      'strike',
      'del',
      'a',
      'span',
    ]

    const isBlock = blockTags.includes(tagName)

    const type = (() => {
      switch (tagName) {
        case 'h1':
          return 'heading-one'
        case 'h2':
          return 'heading-two'
        case 'h3':
          return 'heading-three'
        case 'h4':
        case 'h5':
        case 'h6':
          return 'heading-three'
        case 'ul':
          return 'bulleted-list'
        case 'ol':
          return 'numbered-list'
        case 'li':
          return 'list-item'
        case 'blockquote':
          return 'block-quote'
        default:
          return 'paragraph'
      }
    })()

    const children: SlateNode[] = []

    if (isBlock) {
      for (const child of Array.from(element.childNodes)) {
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent || ''
          if (text.trim()) children.push({ text })
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          const childEl = child as Element
          const childTag = childEl.nodeName.toLowerCase()
          if (inlineTags.includes(childTag)) {
            const textNode: SlateNode = { text: childEl.textContent || '' }
            if (childTag === 'strong' || childTag === 'b') textNode.bold = true
            if (childTag === 'em' || childTag === 'i') textNode.italic = true
            if (childTag === 'u') textNode.underline = true
            if (childTag === 'code') textNode.code = true
            if (childTag === 's' || childTag === 'strike' || childTag === 'del')
              textNode.strikethrough = true
            if (childTag === 'a')
              textNode.href = (childEl as HTMLAnchorElement).href
            children.push(textNode)
          } else {
            children.push(elementToSlateNode(childEl))
          }
        }
      }
    }

    return {
      type,
      children:
        children.length > 0 ? children : [{ text: element.textContent || '' }],
    }
  }

  for (const child of Array.from(div.children)) {
    nodes.push(elementToSlateNode(child))
  }

  return nodes
}

interface SlateRendererProps {
  nodes: SlateNode[]
  className?: string
  spacing?: 'sm' | 'base' | 'lg'
}

export function SlateRenderer({
  nodes,
  className,
  spacing = 'base',
}: SlateRendererProps): ReactNode {
  if (!nodes || nodes.length === 0) return null

  const html = slateToHtml(nodes)
  const spacingClass = {
    sm: 'mb-1 last:mb-0',
    base: 'mb-2 last:mb-0',
    lg: 'mb-4 last:mb-0 text-lg',
  }[spacing]

  return (
    <div
      className={cn(
        'prose prose-sm max-w-none prose-headings:font-[family-name:var(--p-heading-font)] prose-blockquote:border-primary prose-blockquote:not-italic prose-code:bg-muted/50',
        '-page min-h-px',
        className
      )}
    >
      <div
        className={spacingClass}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
