import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { formatCurrency, formatDate } from '@/lib/formatters'
import type { Invoice, Quotation } from '@/lib/types'

type DocType = Invoice | Quotation

export function generateInvoicePDF(document: DocType): jsPDF {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const inv = document as Invoice
  const currency = inv.currency || 'USD'
  const pw = pdf.internal.pageSize.getWidth()
  const ml = 20
  const mr = 20
  let y = 20

  pdf.setFontSize(28)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(30, 30, 30)
  pdf.text('INVOICE', ml, y)
  y += 8
  pdf.setFontSize(11)
  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(120, 120, 120)
  pdf.text(inv.number, ml, y)
  y += 4
  pdf.setFontSize(9)
  pdf.setTextColor(
    inv.status === 'paid' ? 34 : inv.status === 'overdue' ? 220 : 120,
    inv.status === 'paid' ? 140 : inv.status === 'overdue' ? 60 : 120,
    inv.status === 'paid' ? 34 : inv.status === 'overdue' ? 60 : 120
  )
  pdf.text(inv.status.toUpperCase(), ml, y)
  y = Math.max(y, 38)

  const cX = pw - mr - 60
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(60, 60, 60)
  pdf.text('Your Company Name', cX, 20)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(120, 120, 120)
  pdf.text('123 Business Street', cX, 26)
  pdf.text('contact@company.com', cX, 31)
  y = Math.max(y, 38)

  pdf.setDrawColor(220, 220, 220)
  pdf.setLineWidth(0.5)
  pdf.line(ml, y, pw - mr, y)
  y += 8

  pdf.setFontSize(8)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(120, 120, 120)
  pdf.text('BILL TO', ml, y)
  pdf.text('INVOICE DETAILS', pw / 2, y)
  y += 5
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(30, 30, 30)
  pdf.text(inv.client_name, ml, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(100, 100, 100)
  pdf.text(inv.client_email, ml, y + 5)
  if (inv.client_address) pdf.text(inv.client_address, ml, y + 10)

  const dX = pw / 2
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(100, 100, 100)
  const details: [string, string][] = [
    ['Issue Date:', formatDate(inv.issue_date)],
    ['Due Date:', formatDate(inv.due_date)],
    ['Amount Due:', formatCurrency(inv.amount_due)],
  ]
  details.forEach(([l, v], i) => {
    pdf.setFont('helvetica', 'bold')
    pdf.text(l, dX, y + i * 5)
    pdf.setFont('helvetica', 'normal')
    pdf.text(v, dX + 35, y + i * 5)
  })
  y += inv.client_address ? 18 : 13

  pdf.setDrawColor(220, 220, 220)
  pdf.line(ml, y, pw - mr, y)
  y += 6

  const rows = inv.line_items.map((item) => [
    item.description,
    item.quantity.toString(),
    formatCurrency(item.unit_price, currency),
    `${item.tax_rate}%`,
    formatCurrency(item.amount, currency),
  ])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(pdf as any).autoTable({
    startY: y,
    margin: { left: ml, right: mr },
    head: [['Description', 'Qty', 'Unit Price', 'Tax', 'Amount']],
    body: rows,
    headStyles: {
      fillColor: [50, 50, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: { fontSize: 9, textColor: [60, 60, 60] },
    columnStyles: {
      0: { halign: 'left', cellWidth: 70 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 30 },
      3: { halign: 'center', cellWidth: 20 },
      4: { halign: 'right', cellWidth: 30 },
    },
    alternateRowStyles: { fillColor: [248, 248, 248] },
    theme: 'grid',
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (pdf as any).lastAutoTable.finalY + 10

  const sX = pw - mr - 70
  const sRows: [string, string][] = [
    ['Subtotal:', formatCurrency(inv.subtotal, currency)],
  ]
  if (inv.discount_value > 0)
    sRows.push([
      'Discount:',
      `-${formatCurrency(inv.discount_value, currency)}`,
    ])
  sRows.push([
    `Tax (${inv.tax_rate}%):`,
    formatCurrency(inv.tax_amount, currency),
  ])
  sRows.push(['', ''])
  sRows.push(['Total:', formatCurrency(inv.total, currency)])
  sRows.push(['Amount Paid:', formatCurrency(inv.amount_paid, currency)])
  sRows.push(['Amount Due:', formatCurrency(inv.amount_due, currency)])

  pdf.setFontSize(9)
  sRows.forEach(([l, v], i) => {
    const isT = i >= sRows.length - 3
    const isD = i === sRows.length - 1
    pdf.setFont('helvetica', isT ? 'bold' : 'normal')
    pdf.setTextColor(
      isD ? 220 : isT ? 30 : 100,
      isD ? 60 : isT ? 30 : 100,
      isD ? 60 : isT ? 30 : 100
    )
    if (l === '' && v === '') {
      pdf.setDrawColor(200, 200, 200)
      pdf.setLineWidth(0.3)
      pdf.line(sX, y + i * 5.5 - 1, pw - mr, y + i * 5.5 - 1)
      return
    }
    pdf.text(l, sX, y + i * 5.5)
    pdf.text(v, pw - mr, y + i * 5.5, { align: 'right' })
  })

  y += sRows.length * 5.5 + 10
  if (inv.notes || inv.terms_and_conditions) {
    if (y > 250) {
      pdf.addPage()
      y = 20
    }
    pdf.setDrawColor(220, 220, 220)
    pdf.line(ml, y, pw - mr, y)
    y += 8
    if (inv.notes) {
      pdf.setFontSize(9)
      pdf.setFont('helvetica', 'bold')
      pdf.setTextColor(60, 60, 60)
      pdf.text('Notes:', ml, y)
      y += 5
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(8)
      pdf.setTextColor(100, 100, 100)
      const nl = pdf.splitTextToSize(inv.notes, pw - ml - mr)
      pdf.text(nl, ml, y)
      y += nl.length * 4 + 4
    }
    if (inv.terms_and_conditions) {
      pdf.setFontSize(9)
      pdf.setFont('helvetica', 'bold')
      pdf.setTextColor(60, 60, 60)
      pdf.text('Terms & Conditions:', ml, y)
      y += 5
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(8)
      pdf.setTextColor(100, 100, 100)
      const tl = pdf.splitTextToSize(inv.terms_and_conditions, pw - ml - mr)
      pdf.text(tl, ml, y)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pc = (pdf as any).internal.getNumberOfPages?.() ?? 1
  for (let i = 1; i <= pc; i++) {
    pdf.setPage(i)
    pdf.setFontSize(8)
    pdf.setTextColor(150, 150, 150)
    pdf.text(
      `Generated by QMaker  •  Page ${i} of ${pc}`,
      pw / 2,
      pdf.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    )
  }

  return pdf
}

export function downloadInvoicePDF(document: DocType): void {
  const pdf = generateInvoicePDF(document)
  const inv = document as Invoice
  pdf.save(`${inv.number}.pdf`)
}
