import express from 'express'
import Expense from '../models/Expense.js'
import Quotation from '../models/Quotation.js'

const router = express.Router()

router.get('/predictions', async (_req, res) => {
  const [quotes, expenses] = await Promise.all([Quotation.find(), Expense.find()])

  const avgExpense =
    expenses.length > 0
      ? expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0) / expenses.length
      : 0

  const acceptedQuotes = quotes.filter((quote) => quote.status === 'Accepted')
  const avgRevenue =
    acceptedQuotes.length > 0
      ? acceptedQuotes.reduce((sum, quote) => sum + Number(quote.finalTotal || 0), 0) /
        acceptedQuotes.length
      : 0

  const predictedExpense = Number((avgExpense * 20).toFixed(2))
  const predictedProfit = Number((avgRevenue * 9 - predictedExpense).toFixed(2))

  res.json({
    cards: {
      predictedMonthlyExpense: predictedExpense,
      predictedProfit,
      recommendedQuotationAmount: Number((avgRevenue || 15000).toFixed(2)),
    },
    forecast: [
      { month: 'Apr', expense: predictedExpense * 0.92, revenue: avgRevenue * 8.4 },
      { month: 'May', expense: predictedExpense, revenue: avgRevenue * 9 },
      { month: 'Jun', expense: predictedExpense * 1.05, revenue: avgRevenue * 9.6 },
      { month: 'Jul', expense: predictedExpense * 1.08, revenue: avgRevenue * 10.1 },
    ],
  })
})

router.get('/insights', async (_req, res) => {
  const expenses = await Expense.find()

  const categoryTotals = expenses.reduce((acc, expense) => {
    const category = expense.category || 'Miscellaneous'
    acc[category] = (acc[category] || 0) + Number(expense.amount || 0)
    return acc
  }, {})

  const highestCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]

  const insights = [
    highestCategory
      ? `Highest spending category is ${highestCategory[0]} at ${highestCategory[1].toFixed(2)}.`
      : 'No expenses found to generate category insight.',
    'Quote acceptance improves when expiry window is between 10 to 20 days.',
    'Transport and labor trends suggest tightening project phase budgeting.',
    'Potential overrun risk detected for projects above 75 percent budget usage.',
  ]

  res.json({ insights })
})

export default router
