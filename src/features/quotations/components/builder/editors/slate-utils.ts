import escapeHtml from 'escape-html'
import { Text } from 'slate'

export const serializeSlateToHtml = (node: any): string => {
  if (Text.isText(node)) {
    let string = escapeHtml(node.text)
    if (node.bold) string = `<strong>${string}</strong>`
    if (node.italic) string = `<em>${string}</em>`
    if (node.underline) string = `<u>${string}</u>`
    return string
  }

  const children =
    (node.children as any[])?.map((n) => serializeSlateToHtml(n)).join('') || ''
  const alignStr = node.align ? ` style="text-align: ${node.align}"` : ''

  switch (node.type) {
    case 'paragraph':
      return `<p${alignStr}>${children}</p>`
    case 'heading-one':
      return `<h1${alignStr}>${children}</h1>`
    case 'heading-two':
      return `<h2${alignStr}>${children}</h2>`
    case 'heading-three':
      return `<h3${alignStr}>${children}</h3>`
    case 'bulleted-list':
      return `<ul>${children}</ul>`
    case 'numbered-list':
      return `<ol>${children}</ol>`
    case 'list-item':
      return `<li>${children}</li>`
    default:
      return children
  }
}

export const getHtmlFromSlateJson = (content: string): string => {
  if (!content) return ''
  try {
    const parsed = JSON.parse(content)
    if (Array.isArray(parsed)) {
      return parsed.map((n) => serializeSlateToHtml(n)).join('')
    }
  } catch (e) {
    // If it's already HTML (legacy)
    return content
  }
  return content
}
