import { useMemo } from 'react'
import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { TemplatePreview } from '@/features/templates/components/template-preview'
import { getTemplateById } from '@/features/templates/data/templates'

function TemplateDetail() {
  const navigate = useNavigate()
  const { id } = Route.useParams()

  const template = useMemo(() => getTemplateById(id) ?? null, [id])

  if (!template) throw notFound()

  return (
    <>
      <Header fixed />
      <Main className='flex flex-1 flex-col gap-6'>
        <TemplatePreview
          template={template}
          onBack={() => navigate({ to: '/templates' })}
        />
      </Main>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/templates/$id/')({
  component: TemplateDetail,
})
