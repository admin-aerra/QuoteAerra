import { useEffect, useState, useRef } from 'react'
import {
  LAYOUT_SETTLE_DELAY_MS,
  PAGE_BREAK_BUFFER_PX,
  USABLE_WIDTH_PX,
} from './constants'

export interface PagedContent {
  pages: string[]
  isCalculating: boolean
}

/**
 * Hook that takes HTML content and splits it into multiple A4 pages based on a maximum height.
 * It uses a hidden DOM element to accurately measure the rendered height of the content,
 * accounting for CSS styles, fonts, and margin collapsing.
 */
export function usePagedContent(
  html: string,
  maxHeightPx: number,
  firstPageHeaderHeightPx: number = 0,
  themeStyles?: Record<string, string>,
  className?: string
): PagedContent {
  const [pages, setPages] = useState<string[]>([html])
  const [isCalculating, setIsCalculating] = useState(false)
  const measurerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let active = true

    const calculatePages = async () => {
      if (!html) {
        if (active) setPages([''])
        return
      }

      setIsCalculating(true)

      try {
        // Create a hidden measurer if it doesn't exist
        if (!measurerRef.current) {
          const div = document.createElement('div')
          div.style.position = 'absolute'
          div.style.top = '-9999px'
          div.style.left = '-9999px'
          div.style.width = `${USABLE_WIDTH_PX}px`
          div.style.pointerEvents = 'none'
          div.style.visibility = 'hidden'
          document.body.appendChild(div)
          measurerRef.current = div
        }

        const measurer = measurerRef.current
        measurer.innerHTML = ''
        // Apply classes to match ContentRenderer
        measurer.className =
          className || 'prose prose-sm max-w-none section-content'

        // Apply theme styles to measurer
        if (themeStyles) {
          Object.entries(themeStyles).forEach(([key, value]) => {
            measurer.style.setProperty(key, value)
          })
        }

        // We use a temporary container inside the measurer to measure content growth
        const container = document.createElement('div')
        container.style.width = '100%'
        container.style.overflow = 'hidden' // Force margin containment for accurate height
        measurer.appendChild(container)

        // Add a placeholder for the header on the first page
        const headerPlaceholder = document.createElement('div')
        headerPlaceholder.style.height = `${firstPageHeaderHeightPx}px`
        container.appendChild(headerPlaceholder)

        // Wait for styles/layout to settle
        await new Promise((resolve) =>
          setTimeout(resolve, LAYOUT_SETTLE_DELAY_MS)
        )

        if (!active) return

        // Temporary div to parse HTML
        const parser = document.createElement('div')
        parser.innerHTML = html
        const blocks = Array.from(parser.children)

        const newPages: string[] = []
        let currentPageBlocks: Element[] = []

        for (const block of blocks) {
          const blockClone = block.cloneNode(true) as HTMLElement
          container.appendChild(blockClone)

          // Measure the container height. offsetHeight with overflow:hidden is very reliable
          const currentTotalHeight = container.offsetHeight

          if (
            currentTotalHeight > maxHeightPx + PAGE_BREAK_BUFFER_PX &&
            currentPageBlocks.length > 0
          ) {
            // Save current page
            const pageDiv = document.createElement('div')
            currentPageBlocks.forEach((b) =>
              pageDiv.appendChild(b.cloneNode(true))
            )
            newPages.push(pageDiv.innerHTML)

            // Start new page
            currentPageBlocks = [block]

            // Reset container for next page measurement
            container.innerHTML = ''
            // Subsequent pages don't have the header placeholder
            container.appendChild(blockClone.cloneNode(true))
          } else {
            currentPageBlocks.push(block)
          }
        }

        // Add the last page
        if (currentPageBlocks.length > 0) {
          const pageDiv = document.createElement('div')
          currentPageBlocks.forEach((b) =>
            pageDiv.appendChild(b.cloneNode(true))
          )
          newPages.push(pageDiv.innerHTML)
        }

        if (active) {
          setPages(newPages.length > 0 ? newPages : [html])
        }
      } catch (_error) {
        // Fallback to single page if calculation fails
        if (active) setPages([html])
      } finally {
        if (active) setIsCalculating(false)
      }
    }

    calculatePages()

    return () => {
      active = false
    }
  }, [html, maxHeightPx, firstPageHeaderHeightPx, themeStyles, className])

  // Cleanup measurer on unmount
  useEffect(() => {
    return () => {
      if (measurerRef.current) {
        document.body.removeChild(measurerRef.current)
        measurerRef.current = null
      }
    }
  }, [])

  return { pages, isCalculating }
}

