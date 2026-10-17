import { useEffect, useRef } from 'react'
import { useBuilderStore } from './use-builder-store'

const AUTOSAVE_INTERVAL_MS = 10_000

/**
 * Autosaves the builder document every 10s when there are unsaved changes.
 * Silent: never changes status, never toasts — failures only log.
 * Works for both create (new → edit) and edit flows since both render
 * ProposalBuilderLayout with a loaded quotationId.
 */
export function useBuilderAutosave(
  saveDocument: () => Promise<void>,
  enabled = true
) {
  const saveRef = useRef(saveDocument)

  useEffect(() => {
    saveRef.current = saveDocument
  }, [saveDocument])

  useEffect(() => {
    if (!enabled) return

    const timer = window.setInterval(() => {
      // Don't write in background tabs — the next foreground tick catches up.
      if (document.hidden) return

      const { document: doc, isDirty } = useBuilderStore.getState()
      if (!doc?.quotationId || !isDirty) return

      saveRef.current().catch((err) => {
        // eslint-disable-next-line no-console
        console.warn('[autosave] skipped/failed:', err)
      })
    }, AUTOSAVE_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [enabled])
}
