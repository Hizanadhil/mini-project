import bcrypt from 'bcryptjs'
import Customer from '../models/Customer.js'
import Expense from '../models/Expense.js'
import Project from '../models/Project.js'
import Quotation from '../models/Quotation.js'
import User from '../models/User.js'
import { calculateQuotationTotals } from './calculation.js'

export async function seedDatabase() {
  const userCount = await User.countDocuments()

  if (userCount === 0) {
    await User.create({
      fullName: 'Cheng Zou',
      email: 'admin@quotationhub.com',
      passwordHash: await bcrypt.hash('Quote@12345', 10),
      role: 'Admin',
    })
  }

  if ((await Customer.countDocuments()) === 0) {
    await Customer.insertMany([
      {
        customerName: 'Acme Manufacturing',
        companyName: 'Acme Corp',
        email: 'ops@acme.com',
        phone: '+1 555-782-4411',
        address: '742 Industrial Ave, Denver',
        gstNumber: 'GST-ACM-1290',
      },
      {
        customerName: 'Nova Energy',
        companyName: 'Nova Energy Ltd',
        email: 'finance@novaenergy.com',
        phone: '+1 555-321-4420',
        address: '89 Green Park, Austin',
        gstNumber: 'GST-NOV-8921',
      },
    ])
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      {
        projectName: 'Warehouse Upgrade',
        client: 'Acme Manufacturing',
        startDate: new Date('2026-03-01'),
        deadline: new Date('2026-06-30'),
        budget: 120000,
        expenses: 62800,
        completionPercent: 58,
        status: 'Ongoing',
      },
      {
        projectName: 'Solar Distribution',
        client: 'Nova Energy',
        startDate: new Date('2026-02-10'),
        deadline: new Date('2026-08-20'),
        budget: 210000,
        expenses: 84200,
        completionPercent: 42,
        status: 'Ongoing',
      },
    ])
  }

  if ((await Expense.countDocuments()) === 0) {
    await Expense.insertMany([
      {
        expenseId: 'EX-551',
        expenseTitle: 'Steel Materials',
        category: 'Materials',
        amount: 2460,
        date: new Date('2026-04-11'),
        project: 'Warehouse Upgrade',
        paymentMethod: 'Bank Transfer',
      },
      {
        expenseId: 'EX-552',
        expenseTitle: 'Site Labor Week 3',
        category: 'Labor',
        amount: 1980,
        date: new Date('2026-04-15'),
        project: 'Solar Distribution',
        paymentMethod: 'Card',
      },
    ])
  }

  if ((await Quotation.countDocuments()) === 0) {
    const items = [
      { itemName: 'Control Panel', quantity: 2, unitPrice: 3500, taxPercent: 8, discountPercent: 3 },
      { itemName: 'Installation Service', quantity: 1, unitPrice: 4800, taxPercent: 8, discountPercent: 0 },
    ]

    const totals = calculateQuotationTotals(items)

    await Quotation.insertMany([
      {
        quoteId: 'QT-2401',
        customerName: 'Acme Manufacturing',
        customerEmail: 'ops@acme.com',
        customerPhone: '+1 555-782-4411',
        projectName: 'Warehouse Upgrade',
        date: new Date('2026-04-12'),
        expiryDate: new Date('2026-05-12'),
        status: 'Sent',
        items,
        ...totals,
      },
      {
        quoteId: 'QT-2402',
        customerName: 'Nova Energy',
        customerEmail: 'finance@novaenergy.com',
        customerPhone: '+1 555-321-4420',
        projectName: 'Solar Distribution',
        date: new Date('2026-04-17'),
        expiryDate: new Date('2026-05-17'),
        status: 'Accepted',
        items,
        ...totals,
      },
    ])
  }
}
