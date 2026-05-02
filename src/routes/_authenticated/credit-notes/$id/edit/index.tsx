import { createFileRoute } from '@tanstack/react-router'
import { EditCreditNoteView } from '@/features/credit-notes/components/edit-credit-note-view'

export const Route = createFileRoute('/_authenticated/credit-notes/$id/edit/')({
  component: EditCreditNoteComponent,
})

function EditCreditNoteComponent() {
  const { id } = Route.useParams()
  return <EditCreditNoteView id={id} />
}
