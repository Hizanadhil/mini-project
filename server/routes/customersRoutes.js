import express from 'express'
import Customer from '../models/Customer.js'

const router = express.Router()

router.get('/', async (_req, res) => {
  const customers = await Customer.find().sort({ createdAt: -1 })
  res.json(customers)
})

router.post('/', async (req, res) => {
  const payload = {
    customerName: String(req.body?.customerName || '').trim(),
    companyName: String(req.body?.companyName || '').trim(),
    email: String(req.body?.email || '').trim().toLowerCase(),
    phone: String(req.body?.phone || '').trim(),
    address: String(req.body?.address || '').trim(),
    gstNumber: String(req.body?.gstNumber || '').trim(),
    notes: String(req.body?.notes || '').trim(),
  }

  if (!payload.customerName) {
    res.status(400).json({ message: 'Customer name is required.' })
    return
  }

  const customer = await Customer.create(payload)
  res.status(201).json(customer)
})

router.get('/:id', async (req, res) => {
  const customer = await Customer.findById(req.params.id)
  if (!customer) {
    res.status(404).json({ message: 'Customer not found.' })
    return
  }
  res.json(customer)
})

router.put('/:id', async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })

  if (!customer) {
    res.status(404).json({ message: 'Customer not found.' })
    return
  }

  res.json(customer)
})

router.delete('/:id', async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id)

  if (!customer) {
    res.status(404).json({ message: 'Customer not found.' })
    return
  }

  res.json({ ok: true })
})

export default router
