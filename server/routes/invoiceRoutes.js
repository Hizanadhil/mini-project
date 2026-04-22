import express from 'express'
import Invoice from '../models/Invoice.js'
import { calculateQuotationTotals } from '../utils/calculation.js'

const router = express.Router()

function nextInvoiceId() {
  return `INV-${Math.floor(1000 + Math.random() * 9000)}`
}

router.get('/', async (_req, res) => {
  const invoices = await Invoice.find().sort({ createdAt: -1 })
  res.json(invoices)
})

router.post('/', async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : []
  const totals = calculateQuotationTotals(items)

  const payload = {
    invoiceId: nextInvoiceId(),
    customerName: String(req.body?.customerName || '').trim(),
    customerEmail: String(req.body?.customerEmail || '').trim().toLowerCase(),
    customerPhone: String(req.body?.customerPhone || '').trim(),
    projectName: String(req.body?.projectName || '').trim(),
    date: req.body?.date || new Date(),
    dueDate: req.body?.dueDate || new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
    items,
    status: req.body?.status || 'Unpaid',
    quoteId: req.body?.quoteId,
    ...totals,
  }

  if (!payload.customerName || !payload.projectName) {
    res.status(400).json({ message: 'Customer name and project name are required.' })
    return
  }

  const invoice = await Invoice.create(payload)
  res.status(201).json(invoice)
})

router.put('/:id', async (req, res) => {
  const updates = { ...req.body }
  if (Array.isArray(req.body?.items)) {
    Object.assign(updates, calculateQuotationTotals(req.body.items))
  }

  const invoice = await Invoice.findByIdAndUpdate(req.params.id, updates, { new: true })
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' })
  res.json(invoice)
})

router.get('/:id/pdf', async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' })

  const PDFDocument = (await import('pdfkit')).default
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceId}.pdf`)

  const doc = new PDFDocument({ margin: 42 })
  doc.pipe(res)

  // Logo logic
  const User = (await import('../models/User.js')).default
  const admin = await User.findOne({ role: 'Admin' })
  if (admin?.company?.logo) {
    try {
      const base64Data = admin.company.logo.replace(/^data:image\/\w+;base64,/, '')
      const logoBuffer = Buffer.from(base64Data, 'base64')
      doc.image(logoBuffer, { width: 100, align: 'right' })
      doc.moveDown()
    } catch (e) {}
  }

  doc.fontSize(20).text('Commercial Invoice', { align: 'center' })
  doc.moveDown()
  doc.fontSize(12).text(`Invoice ID: ${invoice.invoiceId}`)
  doc.text(`Customer: ${invoice.customerName}`)
  doc.text(`Project: ${invoice.projectName}`)
  doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`)
  doc.text(`Status: ${invoice.status}`)
  doc.moveDown()

  doc.fontSize(13).text('Items')
  invoice.items.forEach((item) => {
    doc.fontSize(11).text(
      `${item.itemName} | Qty ${item.quantity} | Unit ${item.unitPrice} | Tax ${item.taxPercent}%`,
    )
  })

  doc.moveDown()
  doc.fontSize(12).text(`Final Total: ${invoice.finalTotal.toFixed(2)}`)
  doc.end()
})

router.delete('/:id', async (req, res) => {
  await Invoice.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
})

export default router
