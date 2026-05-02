import { cn } from '@/lib/utils'
import aerraLogo from '@/features/quotations/assets/aerra-logo.png'
import waveLogo from '@/features/quotations/assets/wave-pattern.png'
import type { ProposalSection, ProposalDocument } from '../types'
import { useBuilderStore } from '../use-builder-store'
import { replaceVariables } from './utils'

interface CoverData {
  projectTitle: string
  subtitle: string
  clientId?: string
  clientName: string
}

export function CoverPreview({ section }: { section: ProposalSection }) {
  const { document } = useBuilderStore()
  const data = section.data as CoverData

  const clientName = replaceVariables(
    data.clientName || document?.clientName || '',
    document as ProposalDocument
  )

  const formattedDate = new Date()
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .toUpperCase()
    .replace(/ /g, '-')

  return (
    <div
      className='light relative flex min-h-[297mm] w-full flex-col overflow-hidden bg-white font-(family-name:--p-body-font) text-slate-950'
      aria-label={`Cover page for ${data.projectTitle || 'Project Proposal'}`}
    >
      <header
        className='relative h-[290px] w-full overflow-hidden'
        aria-hidden='true'
      >
        <img
          src={waveLogo}
          alt=''
          className='h-full w-full object-cover'
          role='presentation'
        />
      </header>

      <main className='relative flex grow flex-col px-20 py-10'>
        <BrandWatermark />
        <DecorativeAccentBox />

        <section className='absolute top-40 left-20.5 z-10 flex items-center justify-center'>
          <ProposalTitle />
        </section>

        <section className='relative top-82 left-1.5 z-10 flex flex-col gap-2'>
          <ProjectMetadata date={formattedDate} />
        </section>
      </main>

      <Footer clientName={clientName} />
    </div>
  )
}

function BrandWatermark() {
  return (
    <div
      className='pointer-events-none absolute -top-82 right-18 h-[720px] w-[720px] opacity-90'
      aria-hidden='true'
    >
      <img
        src={aerraLogo}
        alt=''
        className='absolute h-full w-full object-cover'
        role='presentation'
      />
    </div>
  )
}

function DecorativeAccentBox() {
  return (
    <div
      className='absolute top-22 right-0 h-40 w-[648px]'
      style={{ backgroundColor: 'var(--p-primary)' }}
      aria-hidden='true'
    />
  )
}

function ProposalTitle() {
  const { document } = useBuilderStore()
  const headingFont = document?.theme.headingFont || 'inter'

  return (
    <h1 className='font-(family-name:--p-heading-font) text-8xl leading-[1.1] font-black tracking-tighter text-white uppercase'>
      <span style={{ color: 'var(--p-primary)' }}>P</span>{' '}
      <span
        className={cn(
          headingFont === 'manrope' && '-ml-4',
          headingFont === 'inter' && '-m-3 mt-0.5 inline-block',
          headingFont === 'system' && '-m-4 mt-1.5 inline-block'
        )}
      >
        ROJECT
      </span>{' '}
      <br />
      <span style={{ color: 'var(--p-primary)' }}> PROPOSAL</span>
    </h1>
  )
}

function ProjectMetadata({ date }: { date: string }) {
  return (
    <div className='flex flex-col gap-1'>
      <h2 className='font-(family-name:--p-heading-font) text-2xl leading-tight font-thin tracking-wide text-black'>
        {date}
      </h2>

      {/* Brand Identity Gradient Divider */}
      <div
        className='my-2 h-0.5 w-[504px] bg-linear-to-r from-(--p-primary) to-(--p-secondary)'
        aria-hidden='true'
      />

      <p className='max-w-[65%] text-2xl leading-snug font-thin text-black'>
        A STRATEGIC BUSINESS PROPOSAL FOR SUSTAINABLE SUCCESS
      </p>
    </div>
  )
}

function Footer({ clientName }: { clientName: string }) {
  return (
    <footer
      className='absolute right-0 bottom-0 left-0 flex h-40 w-full items-center justify-between overflow-hidden px-20'
      style={{ backgroundColor: 'var(--p-primary)' }}
    >
      <div className='flex w-full items-center justify-between'>
        <FooterDetail label='Presented to' value={clientName} />
        <FooterDetail label='Proposal by' value='Aerra Technologies' />
      </div>
    </footer>
  )
}

function FooterDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className='border-l border-white/60 pl-2.5 text-white'>
      <p className='text-sm font-light'>{label}</p>
      <p className='text-base font-semibold'>{value}</p>
    </div>
  )
}
