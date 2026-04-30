export const A4_WIDTH_MM = 210
export const A4_HEIGHT_MM = 297
export const PAGE_PADDING_MM = 10
export const BOTTOM_MARGIN_MM = 10
export const MM_TO_PX = 3.8995275591 // 98.3 DPI

export const USABLE_WIDTH_MM = A4_WIDTH_MM - PAGE_PADDING_MM * 2
export const USABLE_HEIGHT_MM =
  A4_HEIGHT_MM - PAGE_PADDING_MM - BOTTOM_MARGIN_MM

export const USABLE_WIDTH_PX = USABLE_WIDTH_MM * MM_TO_PX
export const USABLE_HEIGHT_PX = USABLE_HEIGHT_MM * MM_TO_PX

export const FIRST_PAGE_HEADER_HEIGHT_PX = 66 // Precise height for H2 (36px) + mb-4 (16px) + pb-3 (12px) + border (2px)

export const PAGE_BREAK_BUFFER_PX = 4 // Buffer to allow slightly more content if it fits

export const LAYOUT_SETTLE_DELAY_MS = 50
