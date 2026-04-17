import type { ProposalDocument } from '../types'

export function replaceVariables(content: string, document: ProposalDocument) {
  if (!content) return content
  return content
    .replace(/{{client_name}}/g, document?.clientName || 'Client Name')
    .replace(/{{project_title}}/g, document?.title || 'Project Title')
    .replace(/{{issue_date}}/g, new Date().toLocaleDateString())
}
