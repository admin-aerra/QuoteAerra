import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { formatCurrency } from '@/lib/formatters'
import { getHtmlFromSlateJson } from '@/features/quotations/components/builder/editors/slate-utils'
import type {
  ProposalDocument,
  ProposalSection,
} from '@/features/quotations/components/builder/types'

export class ProposalGenerator {
  private pdf: jsPDF
  private doc: ProposalDocument
  private currentY: number = 20
  private margin = { top: 20, bottom: 20, left: 20, right: 20 }
  private pageWidth: number
  private pageHeight: number

  constructor(document: ProposalDocument) {
    this.doc = document
    this.pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })
    this.pageWidth = this.pdf.internal.pageSize.getWidth()
    this.pageHeight = this.pdf.internal.pageSize.getHeight()
  }

  public async generate(): Promise<jsPDF> {
    const { sections } = this.doc
    const visibleSections = sections
      .filter((s) => s.isVisible)
      .sort((a, b) => a.order - b.order)

    for (let i = 0; i < visibleSections.length; i++) {
      const section = visibleSections[i]

      if (section.type === 'cover') {
        this.renderCover(section as ProposalSection<'cover'>)
        if (i < visibleSections.length - 1) {
          this.pdf.addPage()
          this.currentY = this.margin.top
        }
      } else {
        this.renderSection(section)

        // Add footer to current page
        this.renderFooter()

        if (i < visibleSections.length - 1) {
          // Heuristic: if we have less than 40mm left, start a new page for the next section
          if (this.currentY > this.pageHeight - this.margin.bottom - 40) {
            this.pdf.addPage()
            this.currentY = this.margin.top
          } else {
            this.currentY += 10 // Spacing between sections
          }
        }
      }
    }

    // Set PDF properties
    this.pdf.setProperties({
      title: this.doc.title,
      subject: `Proposal for ${this.doc.clientName}`,
      author: 'QMaker Document Engine',
      creator: 'QMaker',
    })

    return this.pdf
  }

  private checkPageBreak(heightNeeded: number) {
    if (this.currentY + heightNeeded > this.pageHeight - this.margin.bottom) {
      this.renderFooter()
      this.pdf.addPage()
      this.currentY = this.margin.top
      return true
    }
    return false
  }

  private renderFooter() {
    const pageCount = (this.pdf as any).internal.getNumberOfPages()
    const currentPage = (this.pdf as any).internal.getCurrentPageInfo()
      .pageNumber

    // Don't add footer to cover page (usually page 1 if cover is first)
    if (currentPage === 1 && this.doc.sections[0]?.type === 'cover') return

    const oldFont = this.pdf.getFont()
    const oldSize = this.pdf.getFontSize()

    this.pdf.setFontSize(8)
    this.pdf.setTextColor(150, 150, 150)
    this.pdf.setFont('helvetica', 'normal')

    const footerText = `${this.doc.title}  •  Page ${currentPage} of ${pageCount}`
    this.pdf.text(footerText, this.pageWidth / 2, this.pageHeight - 10, {
      align: 'center',
    })

    // Restore state
    this.pdf.setFont(oldFont.fontName, oldFont.fontStyle)
    this.pdf.setFontSize(oldSize)
  }

  private renderCover(section: ProposalSection<'cover'>) {
    const data = section.data
    const { clientName } = this.doc

    // 1. Background (White)
    this.pdf.setFillColor(255, 255, 255)
    this.pdf.rect(0, 0, this.pageWidth, this.pageHeight, 'F')

    // 2. Wavy Pattern at Top (Simplified for PDF)
    this.pdf.setDrawColor(200, 200, 200)
    this.pdf.setLineWidth(0.1)
    for (let i = 0; i < 10; i++) {
      this.pdf.line(0, 10 + i * 2, this.pageWidth, 15 + i * 2.5)
      this.pdf.line(0, 30 + i * 1.5, this.pageWidth, 25 + i * 2)
    }

    // 3. Company Logo (Triangular A + 'Aerra')
    const logoY = 50
    const logoSize = 15
    const centerX = this.pageWidth / 2

    this.pdf.setFillColor(33, 37, 41) // slate-950
    // Triangle Icon
    this.pdf.path(
      [
        { op: 'm', c: [centerX - 8, logoY + 10] },
        { op: 'l', c: [centerX, logoY - 5] },
        { op: 'l', c: [centerX + 8, logoY + 10] },
        { op: 'l', c: [centerX + 4, logoY + 10] },
        { op: 'l', c: [centerX, logoY + 2] },
        { op: 'l', c: [centerX - 4, logoY + 10] },
        { op: 'h', c: [] },
      ],
      'f'
    )

    this.pdf.setFontSize(24)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(33, 37, 41)
    this.pdf.text('Aerra', centerX, logoY + 20, { align: 'center' })

    // 4. Black Accent Bar
    this.pdf.setFillColor(33, 37, 41)
    this.pdf.rect(this.pageWidth * 0.15, 100, this.pageWidth * 0.85, 40, 'F')

    // 5. Title & Date
    this.pdf.setTextColor(33, 37, 41)
    this.pdf.setFontSize(56)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.text('PROJECT', 20, 170)
    this.pdf.text('PROPOSAL', 20, 190)

    const dateStr = new Date()
      .toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
      .toUpperCase()
      .replace(/ /g, '-')

    this.pdf.setFontSize(18)
    this.pdf.setFont('courier', 'bold') // Mono-like
    this.pdf.setTextColor(100, 100, 100)
    this.pdf.text(dateStr, 20, 205)

    // 6. Blue Underline
    this.pdf.setFillColor(37, 99, 235) // blue-600
    this.pdf.rect(20, 215, 60, 1.5, 'F')

    // 7. Subtitle
    this.pdf.setFontSize(14)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(80, 80, 80)
    const subtitle = (
      data.subtitle || 'A Strategic Business Proposal for Sustainable Success'
    ).toUpperCase()
    const subLines = this.pdf.splitTextToSize(subtitle, this.pageWidth - 60)
    this.pdf.text(subLines, 20, 230)

    // 8. Footer (Black Bar)
    this.pdf.setFillColor(33, 37, 41)
    this.pdf.rect(0, this.pageHeight - 60, this.pageWidth, 60, 'F')

    this.pdf.setTextColor(200, 200, 200)
    this.pdf.setFontSize(8)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.text('PRESENTED TO:', 30, this.pageHeight - 40)
    this.pdf.text('PROPOSAL BY:', this.pageWidth / 2 + 10, this.pageHeight - 40)

    this.pdf.setTextColor(255, 255, 255)
    this.pdf.setFontSize(14)
    this.pdf.text(
      data.clientName || clientName || 'Sahajanand Beverages',
      30,
      this.pageHeight - 30
    )
    this.pdf.text(
      'Aerra Technologies',
      this.pageWidth / 2 + 10,
      this.pageHeight - 30
    )

    // Footer separators
    this.pdf.setDrawColor(255, 255, 255)
    this.pdf.setLineWidth(0.5)
    this.pdf.line(25, this.pageHeight - 42, 25, this.pageHeight - 28)
    this.pdf.line(
      this.pageWidth / 2 + 5,
      this.pageHeight - 42,
      this.pageWidth / 2 + 5,
      this.pageHeight - 28
    )
  }

  private renderSection(section: ProposalSection) {
    // Section Title
    this.pdf.setFontSize(18)
    this.pdf.setFont('helvetica', 'bold')
    this.pdf.setTextColor(this.doc.theme.primaryColor)
    this.pdf.text(section.label, this.margin.left, this.currentY)
    this.currentY += 10

    switch (section.type) {
      case 'about':
      case 'terms':
        this.renderNarrative((section.data as { content: string }).content)
        break
      case 'scope':
        this.renderScope((section.data as { items: string[] }).items)
        break
      case 'pricing':
        this.renderPricing(section.data)
        break
      default:
        this.pdf.setFontSize(10)
        this.pdf.setFont('helvetica', 'normal')
        this.pdf.setTextColor(100, 100, 100)
        this.pdf.text(
          'Section content preview not available in PDF yet.',
          this.margin.left,
          this.currentY
        )
        this.currentY += 10
    }
  }

  private renderNarrative(content: string) {
    const html = getHtmlFromSlateJson(content)
    const text = html
      .replace(/<[^>]*>/g, '\n')
      .replace(/\n\s*\n/g, '\n')
      .trim()

    this.pdf.setFontSize(11)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)

    const lines = this.pdf.splitTextToSize(
      text,
      this.pageWidth - this.margin.left - this.margin.right
    )

    lines.forEach((line: string) => {
      this.checkPageBreak(6)
      this.pdf.text(line, this.margin.left, this.currentY)
      this.currentY += 6
    })
  }

  private renderScope(items: string[]) {
    this.pdf.setFontSize(11)
    this.pdf.setFont('helvetica', 'normal')
    this.pdf.setTextColor(60, 60, 60)

    items.forEach((item, index) => {
      const bullet = `${index + 1}. `
      const text = item
      const combinedLines = this.pdf.splitTextToSize(
        text,
        this.pageWidth - this.margin.left - this.margin.right - 10
      )

      this.checkPageBreak(combinedLines.length * 6)

      this.pdf.text(bullet, this.margin.left, this.currentY)
      this.pdf.text(combinedLines, this.margin.left + 8, this.currentY)
      this.currentY += combinedLines.length * 6 + 2
    })
  }

  private renderPricing(data: any) {
    const items = data.items || []
    const currency = this.doc.currency || 'USD'

    const categories = Array.from(
      new Set(items.map((item: any) => item.category || 'General'))
    )

    categories.forEach((category) => {
      const catItems = items.filter(
        (item: any) => (item.category || 'General') === category
      )

      this.checkPageBreak(20)
      this.pdf.setFontSize(12)
      this.pdf.setFont('helvetica', 'bold')
      this.pdf.setTextColor(100, 100, 100)
      this.pdf.text(category as string, this.margin.left, this.currentY)
      this.currentY += 6

      const rows = catItems.map((item: any) => [
        item.description,
        item.quantity.toString(),
        formatCurrency(item.unitPrice, currency),
        item.isOptional ? 'Optional' : 'Required',
        formatCurrency(item.quantity * item.unitPrice, currency),
      ])

      ;(this.pdf as any).autoTable({
        startY: this.currentY,
        margin: { left: this.margin.left, right: this.margin.right },
        head: [['Description', 'Qty', 'Price', 'Type', 'Total']],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: this.doc.theme.primaryColor },
        didDrawPage: (data: any) => {
          this.currentY = data.cursor.y
        },
      })

      this.currentY = (this.pdf as any).lastAutoTable.finalY + 10
    })
  }
}

export function downloadProposalPDF(document: ProposalDocument): void {
  const generator = new ProposalGenerator(document)
  generator.generate().then((pdf) => {
    const fileName = `${document.title.replace(/\s+/g, '_')}_${document.clientName.replace(/\s+/g, '_')}.pdf`
    pdf.save(fileName)
  })
}
