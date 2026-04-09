import { createFileRoute } from '@tanstack/react-router'
import { GeneralForm } from '@/features/settings/general'

export const Route = createFileRoute('/_authenticated/settings/general')({
  component: () => <GeneralForm />,
})
