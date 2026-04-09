import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import type { Template } from '@/lib/types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { TemplateList } from './components/template-list'
import { TemplatePreview } from './components/template-preview'
import { getTemplates } from './data/templates'

export function Templates() {
  const [activeType, setActiveType] = useState<'all' | 'quotation' | 'invoice'>(
    'all'
  )
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null)

  const templates = useMemo(
    () => getTemplates(activeType === 'all' ? undefined : activeType),
    [activeType]
  )

  const handlePreview = (template: Template) => {
    setPreviewTemplate(template)
  }

  const handleSetDefault = (template: Template) => {
    // TODO: Replace with actual Supabase mutation
    toast.success(`"${template.name}" set as default ${template.type} template`)
  }

  const handleBack = () => {
    setPreviewTemplate(null)
  }

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        {previewTemplate ? (
          <TemplatePreview template={previewTemplate} onBack={handleBack} />
        ) : (
          <>
            {/* Page Header */}
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>Templates</h2>
                <p className='text-muted-foreground'>
                  Choose and customize document templates for quotations and
                  invoices.
                </p>
              </div>
            </div>

            {/* Type Filter Tabs */}
            <Tabs
              value={activeType}
              onValueChange={(v) => setActiveType(v as typeof activeType)}
              className='space-y-6'
            >
              <TabsList>
                <TabsTrigger value='all'>All Templates</TabsTrigger>
                <TabsTrigger value='quotation'>Quotations</TabsTrigger>
                <TabsTrigger value='invoice'>Invoices</TabsTrigger>
              </TabsList>

              <TabsContent value='all' className='space-y-0'>
                <TemplateList
                  templates={templates}
                  onPreview={handlePreview}
                  onSetDefault={handleSetDefault}
                />
              </TabsContent>

              <TabsContent value='quotation' className='space-y-0'>
                <TemplateList
                  templates={templates}
                  onPreview={handlePreview}
                  onSetDefault={handleSetDefault}
                />
              </TabsContent>

              <TabsContent value='invoice' className='space-y-0'>
                <TemplateList
                  templates={templates}
                  onPreview={handlePreview}
                  onSetDefault={handleSetDefault}
                />
              </TabsContent>
            </Tabs>
          </>
        )}
      </Main>
    </>
  )
}
