import { createFileRoute } from '@tanstack/react-router'
import { ExportPreviewPage } from '@/features/quotations/components/export-preview'

export const Route = createFileRoute('/_authenticated/quotations/$id/export/')({
  component: ExportPreviewPage,
})
