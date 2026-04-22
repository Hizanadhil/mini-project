import express from 'express'
import nodemailer from 'nodemailer'
import PDFDocument from 'pdfkit'
import Quotation from '../models/Quotation.js'
import { calculateQuotationTotals } from '../utils/calculation.js'

const router = express.Router()

function nextQuoteId() {
  return `QT-${Math.floor(1000 + Math.random() * 9000)}`
}

router.get('/', async (_req, res) => {
  const quotations = await Quotation.find().sort({ createdAt: -1 })
  res.json(quotations)
})

router.post('/', async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : []
  const totals = calculateQuotationTotals(items)

  const payload = {
    quoteId: nextQuoteId(),
    customerName: String(req.body?.customerName || '').trim(),
    customerEmail: String(req.body?.customerEmail || '').trim().toLowerCase(),
    customerPhone: String(req.body?.customerPhone || '').trim(),
    projectName: String(req.body?.projectName || '').trim(),
    date: req.body?.date,
    expiryDate: req.body?.expiryDate,
    items,
    status: req.body?.status || 'Draft',
    createdBy: req.user.sub,
    ...totals,
  }

  if (!payload.customerName || !payload.projectName || !payload.date || !payload.expiryDate) {
    res.status(400).json({ message: 'Customer name, project, date, and expiry date are required.' })
    return
  }

  const quotation = await Quotation.create(payload)
  res.status(201).json(quotation)
})

router.get('/:id', async (req, res) => {
  const quotation = await Quotation.findById(req.params.id)
  if (!quotation) {
    res.status(404).json({ message: 'Quotation not found.' })
    return
  }
  res.json(quotation)
})

router.put('/:id', async (req, res) => {
  const updates = { ...req.body }

  if (Array.isArray(req.body?.items)) {
    Object.assign(updates, calculateQuotationTotals(req.body.items))
  }

  const quotation = await Quotation.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })

  if (!quotation) {
    res.status(404).json({ message: 'Quotation not found.' })
    return
  }

  res.json(quotation)
})

router.delete('/:id', async (req, res) => {
  const quotation = await Quotation.findByIdAndDelete(req.params.id)

  if (!quotation) {
    res.status(404).json({ message: 'Quotation not found.' })
    return
  }

  res.json({ ok: true })
})

router.get('/:id/pdf', async (req, res) => {
  const quotation = await Quotation.findById(req.params.id)

  if (!quotation) {
    res.status(404).json({ message: 'Quotation not found.' })
    return
  }

  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename=${quotation.quoteId}.pdf`)

  const doc = new PDFDocument({ margin: 42 })
  doc.pipe(res)

  // Fetch admin user to get company logo (assuming first admin or matching by some logic)
  // For simplicity in this demo, we'll fetch the first admin user
  const User = (await import('../models/User.js')).default
  const admin = await User.findOne({ role: 'Admin' })

  if (admin?.company?.logo) {
    try {
      // Base64 to buffer
      const base64Data = admin.company.logo.replace(/^data:image\/\w+;base64,/, '')
      const logoBuffer = Buffer.from(base64Data, 'base64')
      doc.image(logoBuffer, { width: 100, align: 'right' })
      doc.moveDown()
    } catch (e) {
      console.error('Logo embedding failed', e)
    }
  }

  doc.fontSize(20).text('Quotation Document', { align: 'center' })
  doc.moveDown()
  doc.fontSize(12).text(`Quote ID: ${quotation.quoteId}`)
  doc.text(`Customer: ${quotation.customerName}`)
  doc.text(`Project: ${quotation.projectName}`)
  doc.text(`Date: ${quotation.date.toISOString().slice(0, 10)}`)
  doc.text(`Expiry Date: ${quotation.expiryDate.toISOString().slice(0, 10)}`)
  doc.text(`Status: ${quotation.status}`)
  doc.moveDown()

  doc.fontSize(13).text('Items')
  quotation.items.forEach((item) => {
    doc.fontSize(11).text(
      `${item.itemName} | Qty ${item.quantity} | Unit ${item.unitPrice} | Tax ${item.taxPercent}% | Discount ${item.discountPercent}%`,
    )
  })

  doc.moveDown()
  doc.fontSize(12).text(`Subtotal: ${quotation.subtotal.toFixed(2)}`)
  doc.text(`Tax Amount: ${quotation.taxAmount.toFixed(2)}`)
  doc.text(`Discount Amount: ${quotation.discountAmount.toFixed(2)}`)
  doc.text(`Final Total: ${quotation.finalTotal.toFixed(2)}`)

  doc.end()
})

router.post('/:id/email', async (req, res) => {
  const quotation = await Quotation.findById(req.params.id)

  if (!quotation) {
    res.status(404).json({ message: 'Quotation not found.' })
    return
  }

  const recipient = String(req.body?.to || quotation.customerEmail || '').trim().toLowerCase()

  if (!recipient) {
    res.status(400).json({ message: 'Recipient email is required.' })
    return
  }

  const transporter = nodemailer.createTransport({ jsonTransport: true })

  const info = await transporter.sendMail({
    from: 'no-reply@quotationhub.local',
    to: recipient,
    subject: `Quotation ${quotation.quoteId}`,
    text: `Hello ${quotation.customerName}, your quotation total is ${quotation.finalTotal.toFixed(2)}.`,
  })

  res.json({
    ok: true,
    message: 'Quotation email has been queued in demo transport.',
    preview: info.message,
  })
})

export default router
