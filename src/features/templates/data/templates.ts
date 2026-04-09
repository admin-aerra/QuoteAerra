import type { Template } from '@/lib/types'

export const templates: Template[] = [
  // --- Quotation Templates ---
  {
    id: 'qt-minimal',
    name: 'Minimal',
    type: 'quotation',
    description:
      'Clean and simple layout with minimal styling. Perfect for modern businesses.',
    is_default: true,
    is_system: true,
    preview_url: '/images/templates/qt-minimal.png',
    created_at: new Date().toISOString(),
  },
  {
    id: 'qt-professional',
    name: 'Professional',
    type: 'quotation',
    description:
      'Formal layout with headers, footers, and detailed sections. Ideal for corporate clients.',
    is_default: false,
    is_system: true,
    preview_url: '/images/templates/qt-professional.png',
    created_at: new Date().toISOString(),
  },
  {
    id: 'qt-bold',
    name: 'Bold',
    type: 'quotation',
    description:
      'Eye-catching design with strong colors and prominent typography. Great for creative agencies.',
    is_default: false,
    is_system: true,
    preview_url: '/images/templates/qt-bold.png',
    created_at: new Date().toISOString(),
  },

  // --- Invoice Templates ---
  {
    id: 'inv-minimal',
    name: 'Minimal',
    type: 'invoice',
    description:
      'Clean invoice layout focused on clarity. Shows only essential payment details.',
    is_default: true,
    is_system: true,
    preview_url: '/images/templates/inv-minimal.png',
    created_at: new Date().toISOString(),
  },
  {
    id: 'inv-professional',
    name: 'Professional',
    type: 'invoice',
    description:
      'Detailed invoice with company branding, payment terms, and notes sections.',
    is_default: false,
    is_system: true,
    preview_url: '/images/templates/inv-professional.png',
    created_at: new Date().toISOString(),
  },
  {
    id: 'inv-bold',
    name: 'Bold',
    type: 'invoice',
    description:
      'Vibrant invoice design with colored headers and accent blocks. Makes a strong impression.',
    is_default: false,
    is_system: true,
    preview_url: '/images/templates/inv-bold.png',
    created_at: new Date().toISOString(),
  },
]

export function getTemplates(type?: 'quotation' | 'invoice'): Template[] {
  if (!type) return templates
  return templates.filter((t) => t.type === type)
}

export function getTemplateById(id: string): Template | undefined {
  return templates.find((t) => t.id === id)
}

export function getDefaultTemplate(type: 'quotation' | 'invoice'): Template {
  return (
    templates.find((t) => t.type === type && t.is_default) ??
    templates.find((t) => t.type === type)!
  )
}
