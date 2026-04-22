import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useOutletContext } from 'react-router-dom'
import { getRequest, postRequest } from '../lib/apiClient'
import { formatCurrency } from '../lib/formatters'

function ExpensesPage() {
  const { user } = useOutletContext()
  const [expenses, setExpenses] = useState([])
  const [form, setForm] = useState({
    expenseTitle: '',
    category: '',
    amount: '',
    date: '',
    project: '',
    paymentMethod: '',
    description: '',
  })
  const [error, setError] = useState('')

  const loadExpenses = () => {
    getRequest('/api/expenses')
      .then((payload) => setExpenses(payload || []))
      .catch((requestError) => setError(requestError.message))
  }

  useEffect(() => {
    loadExpenses()
  }, [])

  const userCurrency = user?.currency || 'USD'

  const categoryData = useMemo(() => {
    const map = new Map()

    expenses.forEach((item) => {
      map.set(item.category, (map.get(item.category) || 0) + Number(item.amount || 0))
    })

    return Array.from(map.entries()).map(([category, total]) => ({ category, total }))
  }, [expenses])

  const highestCategory = categoryData.slice().sort((a, b) => b.total - a.total)[0]

  const handleChange = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await postRequest('/api/expenses', {
        ...form,
        amount: Number(form.amount || 0),
        receiptName: '',
      })

      setForm({
        expenseTitle: '',
        category: '',
        amount: '',
        date: '',
        project: '',
        paymentMethod: '',
        description: '',
      })
      loadExpenses()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Expense Management</h1>
        <p>Record expenses, monitor spending patterns, and review budget pressure.</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="module-grid module-grid-2">
        <article className="panel-card">
          <h2>Add Expense</h2>
          <form className="grid-form" onSubmit={handleSubmit}>
            <input type="text" placeholder="Expense Title" value={form.expenseTitle} onChange={handleChange('expenseTitle')} />
            <select value={form.category} onChange={handleChange('category')}>
              <option value="" disabled>
                Category
              </option>
              <option>Materials</option>
              <option>Labor</option>
              <option>Transport</option>
              <option>Maintenance</option>
              <option>Miscellaneous</option>
            </select>
            <input type="number" placeholder="Amount" value={form.amount} onChange={handleChange('amount')} />
            <input type="date" aria-label="Date" value={form.date} onChange={handleChange('date')} />
            <input type="text" placeholder="Project" value={form.project} onChange={handleChange('project')} />
            <input
              type="text"
              placeholder="Payment Method"
              value={form.paymentMethod}
              onChange={handleChange('paymentMethod')}
            />
            <textarea rows="4" placeholder="Description" value={form.description} onChange={handleChange('description')} />
            <div className="button-row">
              <button type="submit">Save Expense</button>
            </div>
          </form>
        </article>

        <article className="panel-card">
          <h2>Expense Analysis</h2>
          <div className="stack-list">
            <p>
              Highest Spending Category:{' '}
              {highestCategory ? `${highestCategory.category} (${formatCurrency(highestCategory.total, userCurrency)})` : 'N/A'}
            </p>
            <p>Monthly Comparison: Live trend from stored records.</p>
            <p>Budget Warnings: Review projects where expense curve is accelerating.</p>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe8f0" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value, userCurrency)} />
                  <Bar dataKey="total" fill="#0a8f87" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </article>
      </div>

      <article className="panel-card">
        <h2>Expense List</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Expense ID</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Project</th>
                <th>Date</th>
                <th>Payment Method</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((row) => (
                <tr key={row._id}>
                  <td>{row.expenseId}</td>
                  <td>{row.category}</td>
                  <td>{formatCurrency(row.amount, userCurrency)}</td>
                  <td>{row.project || '-'}</td>
                  <td>{new Date(row.date).toISOString().slice(0, 10)}</td>
                  <td>{row.paymentMethod || '-'}</td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </article>
      </section>
  )
}

export default ExpensesPage
