import { FileText, Receipt, Star, Eye } from 'lucide-react'
import type { Template } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface TemplateCardProps {
  template: Template
  onPreview: (template: Template) => void
  onSetDefault: (template: Template) => void
}

export function TemplateCard({
  template,
  onPreview,
  onSetDefault,
}: TemplateCardProps) {
  return (
    <Card className='flex flex-col transition-shadow hover:shadow-md'>
      <CardHeader>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-2'>
            {template.type === 'quotation' ? (
              <FileText className='h-5 w-5 text-muted-foreground' />
            ) : (
              <Receipt className='h-5 w-5 text-muted-foreground' />
            )}
            <CardTitle>{template.name}</CardTitle>
          </div>
          <Badge
            variant={template.type === 'quotation' ? 'default' : 'secondary'}
          >
            {template.type}
          </Badge>
        </div>
        <CardDescription>{template.description}</CardDescription>
      </CardHeader>
      <CardContent className='flex-1'>
        {/* Template preview placeholder */}
        <div className='flex aspect-[3/4] items-center justify-center rounded-lg border bg-muted/50'>
          <div className='space-y-2 text-center'>
            <div className='mx-auto h-12 w-12 rounded-full bg-muted' />
            <p className='text-sm text-muted-foreground'>Preview</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          {template.is_default && (
            <Badge variant='outline' className='text-xs'>
              <Star className='me-1 h-3 w-3 text-yellow-500' />
              Default
            </Badge>
          )}
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => onPreview(template)}
          >
            <Eye className='me-1 h-4 w-4' />
            Preview
          </Button>
          {!template.is_default && (
            <Button size='sm' onClick={() => onSetDefault(template)}>
              Set Default
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

interface TemplateListProps {
  templates: Template[]
  onPreview: (template: Template) => void
  onSetDefault: (template: Template) => void
}

export function TemplateList({
  templates,
  onPreview,
  onSetDefault,
}: TemplateListProps) {
  if (templates.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center'>
        <FileText className='mb-4 h-12 w-12 text-muted-foreground' />
        <h3 className='text-lg font-semibold'>No templates found</h3>
        <p className='mt-1 text-sm text-muted-foreground'>
          System templates are provided by default.
        </p>
      </div>
    )
  }

  return (
    <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onPreview={onPreview}
          onSetDefault={onSetDefault}
        />
      ))}
    </div>
  )
}
