import { Mail, Phone, MapPin, User } from 'lucide-react'
import type { ProposalDocument, ProposalSection } from '../types'
import { replaceVariables } from './utils'

interface ContactData {
  name: string
  email: string
  phone: string
  address: string
}

export function ContactPreview({
  section,
  document,
}: {
  section: ProposalSection
  document: ProposalDocument
}) {
  const data = section.data as ContactData

  const name = replaceVariables(data.name, document)
  const email = replaceVariables(data.email, document)
  const phone = replaceVariables(data.phone, document)
  const address = replaceVariables(data.address, document)

  const contactFields = [
    { icon: User, label: 'Name', value: name },
    { icon: Mail, label: 'Email', value: email },
    { icon: Phone, label: 'Phone', value: phone },
    { icon: MapPin, label: 'Address', value: address },
  ]

  return (
    <div className='space-y-8'>
      <h2
        className='border-b-2 border-muted/20 pb-3 font-(family-name:--p-heading-font) text-4xl font-extrabold tracking-tight'
        style={{ color: 'var(--p-primary)' }}
      >
        {section.label}
      </h2>

      <div className='grid gap-6'>
        {contactFields.map((field) => {
          const Icon = field.icon
          return (
            <div key={field.label} className='flex items-start gap-4'>
              <div
                className='mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg'
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                <Icon className='size-5 text-white' />
              </div>
              <div className='space-y-0.5'>
                <p className='text-xs font-bold tracking-wider text-muted-foreground uppercase opacity-60'>
                  {field.label}
                </p>
                <p className='font-(family-name:--p-body-font) text-base leading-relaxed'>
                  {field.value || (
                    <span className='italic text-muted-foreground/40'>
                      Not provided
                    </span>
                  )}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
