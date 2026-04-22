import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useOutletContext } from 'react-router-dom'
import { getRequest } from '../lib/apiClient'
import { formatCurrency } from '../lib/formatters'

function ReportsPage() {
  const { user } = useOutletContext()
  const [rows, setRows] = useState([])
  const [totals, setTotals] = useState({ revenue: 0, expenses: 0, profit: 0 })
  const [successRate, setSuccessRate] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    getRequest('/api/reports/financial')
      .then((payload) => {
        setRows(payload.rows || [])
        setTotals(payload.totals || { revenue: 0, expenses: 0, profit: 0 })
        setSuccessRate(payload.quotationSuccessRate || 0)
      })
      .catch((requestError) => setError(requestError.message))
  }, [])

  const userCurrency = user?.currency || 'USD'

  const chartRows = useMemo(
    () =>
      rows.map((row) => ({
        month: row.month,
        revenue: Number(row.revenue || 0),
        expenses: Number(row.expenses || 0),
        profit: Number(row.profit || 0),
      })),
    [rows],
  )

  const downloadFile = (endpoint) => {
    window.open(endpoint, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Reports</h1>
        <p>Generate financial, revenue, expense, and profit/loss reports with export options.</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <article className="panel-card">
        <h2>Report Actions</h2>
        <div className="table-toolbar">
          <button type="button" onClick={() => downloadFile('/api/reports/export/pdf')}>
            Download PDF
          </button>
          <button type="button" onClick={() => downloadFile('/api/reports/export/excel')}>
            Download Excel
          </button>
        </div>
      </article>

      <div className="module-grid module-grid-3">
        <article className="panel-card compact-card">
          <h3>Total Revenue</h3>
          <strong>{formatCurrency(totals.revenue, userCurrency)}</strong>
          <p>From accepted quotations in selected period.</p>
        </article>
        <article className="panel-card compact-card">
          <h3>Total Expenses</h3>
          <strong>{formatCurrency(totals.expenses, userCurrency)}</strong>
          <p>Operational and project-related expenses.</p>
        </article>
        <article className="panel-card compact-card">
          <h3>Quotation Success Rate</h3>
          <strong>{successRate}%</strong>
          <p>Accepted quotation ratio over generated quotations.</p>
        </article>
      </div>

      <article className="panel-card">
        <h2>Financial Trends</h2>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartRows}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe8f0" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value, userCurrency)} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#0a8f87" strokeWidth={2} />
              <Line type="monotone" dataKey="expenses" stroke="#335f7f" strokeWidth={2} />
              <Line type="monotone" dataKey="profit" stroke="#3ea57f" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Revenue</th>
                <th>Expenses</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month}>
                  <td>{row.month}</td>
                  <td>{formatCurrency(row.revenue, userCurrency)}</td>
                  <td>{formatCurrency(row.expenses, userCurrency)}</td>
                  <td>{formatCurrency(row.profit, userCurrency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default ReportsPage
