import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ProposalSection } from '../types'
import { useBuilderStore } from '../use-builder-store'

interface ContactEditorProps {
  section: ProposalSection<'contact'>
}

export function ContactEditor({ section }: ContactEditorProps) {
  const { updateSection } = useBuilderStore()
  const { data } = section

  const handleChange = (field: keyof typeof data, value: string) => {
    updateSection(section.id, { [field]: value })
  }

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-2'>
          <Label htmlFor='contactName'>Contact Name</Label>
          <Input
            id='contactName'
            value={data.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder='e.g., John Doe'
          />
        </div>
        <div className='space-y-2'>
          <Label htmlFor='contactEmail'>Email Address</Label>
          <Input
            id='contactEmail'
            type='email'
            value={data.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder='e.g., john@company.com'
          />
        </div>
      </div>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-2'>
          <Label htmlFor='contactPhone'>Phone Number</Label>
          <Input
            id='contactPhone'
            type='tel'
            value={data.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder='e.g., +1 234 567 890'
          />
        </div>
      </div>

      <div className='space-y-2'>
        <Label htmlFor='contactAddress'>Address</Label>
        <Textarea
          id='contactAddress'
          value={data.address}
          onChange={(e) => handleChange('address', e.target.value)}
          placeholder='e.g., 123 Business Ave, Suite 100, New York, NY 10001'
          rows={3}
        />
      </div>
    </div>
  )
}
