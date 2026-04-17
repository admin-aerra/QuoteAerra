import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface ScopeEditorProps {
  section: ProposalSection<'scope'>
}

export function ScopeEditor({ section }: ScopeEditorProps) {
  const { updateSection } = useBuilderStore()
  const data = section.data

  return (
    <div className='space-y-4'>
      <div className='space-y-2'>
        <Label>Scope Items</Label>
        {data.items.map((item, index) => (
          <div key={index} className='flex gap-2'>
            <Input
              value={item}
              onChange={(e) => {
                const newItems = [...data.items]
                newItems[index] = e.target.value
                updateSection(section.id, { items: newItems })
              }}
              placeholder={`Item ${index + 1}`}
            />
            <button
              onClick={() => {
                const newItems = data.items.filter((_, i) => i !== index)
                updateSection(section.id, { items: newItems })
              }}
              className='text-muted-foreground hover:text-foreground'
            >
              ×
            </button>
          </div>
        ))}
        <Button
          variant='outline'
          onClick={() => {
            const newItems = [...data.items, '']
            updateSection(section.id, { items: newItems })
          }}
        >
          Add Item
        </Button>
      </div>
    </div>
  )
}
