import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import analyticsRoutes from './routes/analyticsRoutes.js'
import authRoutes from './routes/authRoutes.js'
import customersRoutes from './routes/customersRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import expensesRoutes from './routes/expensesRoutes.js'
import projectsRoutes from './routes/projectsRoutes.js'
import quotationsRoutes from './routes/quotationsRoutes.js'
import reportsRoutes from './routes/reportsRoutes.js'
import itemRoutes from './routes/itemRoutes.js'
import searchRoutes from './routes/searchRoutes.js'
import invoiceRoutes from './routes/invoiceRoutes.js'
import { authMiddleware } from './middleware/auth.js'
import { connectDatabase } from './utils/db.js'
import { seedDatabase } from './utils/seedData.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)

app.use('/api/customers', authMiddleware, customersRoutes)
app.use('/api/projects', authMiddleware, projectsRoutes)
app.use('/api/expenses', authMiddleware, expensesRoutes)
app.use('/api/quotations', authMiddleware, quotationsRoutes)
app.use('/api/dashboard', authMiddleware, dashboardRoutes)
app.use('/api/reports', authMiddleware, reportsRoutes)
app.use('/api/analytics', authMiddleware, analyticsRoutes)
app.use('/api/items', authMiddleware, itemRoutes)
app.use('/api/search', authMiddleware, searchRoutes)
app.use('/api/invoices', authMiddleware, invoiceRoutes)

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ message: 'Unexpected server error' })
})

async function startServer() {
  await connectDatabase()
  await seedDatabase()

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`)
  })
}

startServer().catch((error) => {
  console.error('Server startup failed', error)
  process.exit(1)
})
