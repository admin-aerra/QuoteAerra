'use client'

import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react'
import { usePDFValidation } from '@/lib/pdf/use-pdf-validation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { ProposalDocument } from '@/features/quotations/components/builder/types'

interface ValidationBannerProps {
  document: ProposalDocument | null
  onExportAnyway?: () => void
  showWarnings?: boolean
}

export function ValidationBanner({
  document,
  onExportAnyway,
  showWarnings = true,
}: ValidationBannerProps) {
  const { report } = usePDFValidation({ document })

  if (!report || (!showWarnings && report.isValid)) {
    return null
  }

  if (!report.isValid) {
    return (
      <div className='flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4'>
        <AlertTriangle className='size-5 shrink-0 text-destructive' />
        <div className='flex-1 space-y-2'>
          <div className='flex items-center justify-between'>
            <h4 className='font-semibold text-destructive'>
              Document has validation issues
            </h4>
          </div>
          <ul className='space-y-1 text-sm text-destructive/90'>
            {report.blockingIssues.slice(0, 3).map((issue, index) => (
              <li key={index} className='flex items-center gap-2'>
                <X className='size-3 shrink-0' />
                {issue}
              </li>
            ))}
            {report.blockingIssues.length > 3 && (
              <li className='text-xs'>
                +{report.blockingIssues.length - 3} more issue(s)
              </li>
            )}
          </ul>
          {onExportAnyway && (
            <div className='pt-2'>
              <Button
                size='sm'
                variant='outline'
                onClick={onExportAnyway}
                className='border-destructive/50 text-destructive hover:bg-destructive/20'
              >
                Export Anyway
              </Button>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (report.warnings.length > 0 && showWarnings) {
    return (
      <div className='flex items-start gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4'>
        <AlertTriangle className='size-5 shrink-0 text-amber-600' />
        <div className='flex-1 space-y-2'>
          <div className='flex items-center justify-between'>
            <h4 className='font-semibold text-amber-800'>
              Export recommendations
            </h4>
          </div>
          <ul className='space-y-1 text-sm text-amber-700'>
            {report.warnings.slice(0, 3).map((warning, index) => (
              <li key={index} className='flex items-center gap-2'>
                <Info className='size-3 shrink-0' />
                {warning.message}
              </li>
            ))}
            {report.warnings.length > 3 && (
              <li className='text-xs'>
                +{report.warnings.length - 3} more suggestion(s)
              </li>
            )}
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div className='flex items-center gap-2 rounded-lg border border-green-500/50 bg-green-500/10 p-3'>
      <CheckCircle className='size-4 shrink-0 text-green-600' />
      <span className='text-sm text-green-700'>
        Document ready for professional PDF export
      </span>
    </div>
  )
}

export function ValidationIndicator({
  document,
}: {
  document: ProposalDocument | null
}) {
  const { report } = usePDFValidation({ document })

  if (!report) {
    return null
  }

  const issueCount = report.issues.length + report.warnings.length

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        !report.isValid && 'bg-destructive/10 text-destructive',
        report.isValid && issueCount > 0
          ? 'bg-amber-500/10 text-amber-700'
          : 'bg-green-500/10 text-green-700'
      )}
    >
      {!report.isValid ? (
        <>
          <AlertTriangle className='size-3' />
          {issueCount} issue(s)
        </>
      ) : issueCount > 0 ? (
        <>
          <Info className='size-3' />
          {issueCount} suggestion(s)
        </>
      ) : (
        <>
          <CheckCircle className='size-3' />
          Ready
        </>
      )}
    </div>
  )
}

export function SectionValidationBadge({
  sectionId,
  document,
}: {
  sectionId: string
  document: ProposalDocument | null
}) {
  const { report } = usePDFValidation({ document })

  if (!report) {
    return null
  }

  const sectionResult = report.sectionResults.get(sectionId)

  if (!sectionResult) {
    return null
  }

  return (
    <div
      className={cn(
        'flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium tracking-wider uppercase',
        !sectionResult.isValid && 'bg-destructive/10 text-destructive',
        sectionResult.isValid &&
          sectionResult.warnings.length > 0 &&
          'bg-amber-500/10 text-amber-700',
        sectionResult.isValid &&
          sectionResult.warnings.length === 0 &&
          'bg-green-500/10 text-green-700'
      )}
    >
      {!sectionResult.isValid ? (
        <AlertTriangle className='size-2.5' />
      ) : sectionResult.warnings.length > 0 ? (
        <Info className='size-2.5' />
      ) : (
        <CheckCircle className='size-2.5' />
      )}
    </div>
  )
}
