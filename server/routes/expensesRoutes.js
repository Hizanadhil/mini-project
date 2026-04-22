import express from 'express'
import Expense from '../models/Expense.js'

const router = express.Router()

function nextExpenseId() {
  return `EX-${Math.floor(1000 + Math.random() * 9000)}`
}

router.get('/', async (_req, res) => {
  const expenses = await Expense.find().sort({ date: -1 })
  res.json(expenses)
})

router.post('/', async (req, res) => {
  const payload = {
    expenseId: nextExpenseId(),
    expenseTitle: String(req.body?.expenseTitle || '').trim(),
    category: req.body?.category,
    amount: Number(req.body?.amount || 0),
    date: req.body?.date,
    project: String(req.body?.project || '').trim(),
    paymentMethod: String(req.body?.paymentMethod || '').trim(),
    description: String(req.body?.description || '').trim(),
    receiptName: String(req.body?.receiptName || '').trim(),
    createdBy: req.user.sub,
  }

  if (!payload.expenseTitle || !payload.category || !payload.date || payload.amount <= 0) {
    res.status(400).json({ message: 'Title, category, amount, and date are required.' })
    return
  }

  const expense = await Expense.create(payload)
  res.status(201).json(expense)
})

router.put('/:id', async (req, res) => {
  const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })

  if (!expense) {
    res.status(404).json({ message: 'Expense not found.' })
    return
  }

  res.json(expense)
})

router.delete('/:id', async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id)

  if (!expense) {
    res.status(404).json({ message: 'Expense not found.' })
    return
  }

  res.json({ ok: true })
})

export default router
