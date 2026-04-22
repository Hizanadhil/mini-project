import express from 'express'
import Expense from '../models/Expense.js'
import Quotation from '../models/Quotation.js'

const router = express.Router()

function monthLabel(dateString) {
  return new Date(dateString).toLocaleString('en-US', { month: 'short' })
}

router.get('/summary', async (req, res) => {
  const isEmployee = req.user.role === 'Employee'
  const filter = isEmployee ? { createdBy: req.user.sub } : {}

  const [quotes, acceptedQuotes, pendingQuotes, expenses] = await Promise.all([
    Quotation.find(filter),
    Quotation.find({ ...filter, status: 'Accepted' }),
    Quotation.find({ ...filter, status: { $in: ['Draft', 'Sent'] } }),
    Expense.find(filter),
  ])

  const totalRevenue = quotes
    .filter((q) => q.status === 'Accepted')
    .reduce((sum, q) => sum + Number(q.finalTotal || 0), 0)

  const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const response = {
    totalQuotations: quotes.length,
    acceptedQuotations: acceptedQuotes.length,
    pendingQuotations: pendingQuotes.length,
  }

  if (!isEmployee) {
    Object.assign(response, {
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
    })
  }

  res.json(response)
})

router.get('/charts', async (req, res) => {
  const isEmployee = req.user.role === 'Employee'
  const filter = isEmployee ? { createdBy: req.user.sub } : {}

  const [quotes, expenses] = await Promise.all([
    Quotation.find(filter),
    Expense.find(filter)
  ])

  const monthly = new Map()
  
  if (isEmployee) {
    // For employees, show Quote Success Rate chart
    quotes.forEach((quote) => {
      const label = monthLabel(quote.date)
      const current = monthly.get(label) || { month: label, created: 0, accepted: 0 }
      current.created += 1
      if (quote.status === 'Accepted') current.accepted += 1
      monthly.set(label, current)
    })
    
    res.json({
      successRateData: Array.from(monthly.values()),
      expenseBreakdown: [] // Employees don't need expense breakdown
    })
    return
  }

  // Admin original logic
  quotes.forEach((quote) => {
    const label = monthLabel(quote.date)
    const current = monthly.get(label) || { month: label, revenue: 0, expense: 0 }
    current.revenue += Number(quote.finalTotal || 0)
    monthly.set(label, current)
  })

  expenses.forEach((expense) => {
    const label = monthLabel(expense.date)
    const current = monthly.get(label) || { month: label, revenue: 0, expense: 0 }
    current.expense += Number(expense.amount || 0)
    monthly.set(label, current)
  })

  const categoryMap = new Map()
  expenses.forEach((expense) => {
    categoryMap.set(
      expense.category,
      (categoryMap.get(expense.category) || 0) + Number(expense.amount || 0),
    )
  })

  res.json({
    monthlyRevenue: Array.from(monthly.values()),
    expenseBreakdown: Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value })),
  })
})

router.get('/activity', async (req, res) => {
  const isEmployee = req.user.role === 'Employee'
  const filter = isEmployee ? { createdBy: req.user.sub } : {}

  const [quotes, expenses] = await Promise.all([
    Quotation.find(filter).sort({ createdAt: -1 }).limit(5),
    Expense.find(filter).sort({ createdAt: -1 }).limit(5),
  ])

  const activity = [
    ...quotes.map((quote) => ({
      type: 'Quotation',
      details: `${quote.quoteId} - ${quote.projectName}`,
      date: quote.createdAt,
      amount: quote.finalTotal,
    })),
    ...expenses.map((expense) => ({
      type: 'Expense',
      details: `${expense.expenseId} - ${expense.expenseTitle}`,
      date: expense.createdAt,
      amount: expense.amount,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8)

  res.json(activity)
})

export default router
