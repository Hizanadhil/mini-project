import { useEffect, useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getRequest } from '../lib/apiClient'
import { formatCurrency } from '../lib/formatters'

function DashboardPage() {
  const { user } = useOutletContext()
  const [summary, setSummary] = useState(null)
  const [chartData, setChartData] = useState({ monthlyRevenue: [], expenseBreakdown: [] })
  const [activity, setActivity] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    Promise.all([
      getRequest('/api/dashboard/summary'),
      getRequest('/api/dashboard/charts'),
      getRequest('/api/dashboard/activity'),
    ])
      .then(([summaryPayload, chartsPayload, activityPayload]) => {
        if (!mounted) {
          return
        }

        setSummary(summaryPayload)
        setChartData(chartsPayload)
        setActivity(activityPayload)
      })
      .catch((requestError) => {
        if (!mounted) {
          return
        }

        setError(requestError.message)
      })

    return () => {
      mounted = false
    }
  }, [])

  const userCurrency = user?.currency || 'USD'

  const isEmployee = user?.role === 'Employee'

  const summaryCards = useMemo(() => {
    if (!summary) {
      return []
    }

    const cards = [
      { label: isEmployee ? 'My Quotations' : 'Total Quotations', value: summary.totalQuotations, route: '/quotations' },
      { label: isEmployee ? 'My Accepted' : 'Accepted Quotations', value: summary.acceptedQuotations, route: '/quotations' },
      { label: isEmployee ? 'My Pending' : 'Pending Quotations', value: summary.pendingQuotations, route: '/quotations' },
    ]

    if (!isEmployee) {
      cards.push(
        { label: 'Total Revenue', value: formatCurrency(summary.totalRevenue, userCurrency), route: '/reports' },
        { label: 'Total Expenses', value: formatCurrency(summary.totalExpenses, userCurrency), route: '/expenses' },
        { label: 'Net Profit', value: formatCurrency(summary.netProfit, userCurrency), route: '/reports' }
      )
    }

    return cards
  }, [summary, userCurrency, isEmployee])

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>{isEmployee ? 'My Workspace' : 'Business Dashboard'}</h1>
        <p>
          {isEmployee 
            ? 'Track your quotation history and personal performance metrics.' 
            : 'Operational overview with real-time financial and activity insights.'}
        </p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <div className={`module-grid ${isEmployee ? 'module-grid-3' : 'module-grid-3'}`}>
        {summaryCards.map((card) => (
          <article key={card.label} className="panel-card compact-card">
            <h3>{card.label}</h3>
            <strong>{card.value}</strong>
            <Link className="inline-link" to={card.route}>
              Open module
            </Link>
          </article>
        ))}
      </div>

      {!isEmployee ? (
        <>
          <div className="module-grid module-grid-2">
            <article className="panel-card">
              <h2>Monthly Revenue and Expense</h2>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={270}>
                  <LineChart data={chartData.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe8f0" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value, userCurrency)} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#0a8f87" strokeWidth={2} />
                    <Line type="monotone" dataKey="expense" stroke="#2b5f85" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel-card">
              <h2>Expense Breakdown</h2>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Tooltip formatter={(value) => formatCurrency(value, userCurrency)} />
                    <Legend />
                    <Pie data={chartData.expenseBreakdown} dataKey="value" nameKey="name" outerRadius={95}>
                      {chartData.expenseBreakdown.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={['#0a8f87', '#3e7aab', '#95b8d3', '#56bfa2', '#264f6d'][index % 5]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>

          <div className="module-grid module-grid-2">
            <article className="panel-card">
              <h2>Profit vs Expense</h2>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe8f0" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value, userCurrency)} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#0a8f87" />
                    <Bar dataKey="expense" fill="#4f7593" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel-card">
              <h2>Quick Actions</h2>
              <div className="quick-actions">
                <Link to="/quotations">Create Quotation</Link>
                <Link to="/expenses">Add Expense</Link>
                <Link to="/customers">Add Customer</Link>
                <Link to="/reports">Generate Reports</Link>
              </div>
            </article>
          </div>
        </>
      ) : (
        <div className="module-grid module-grid-2">
          <article className="panel-card">
            <h2>Success Rate (Created vs Accepted)</h2>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.successRateData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe8f0" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="created" fill="#95b8d3" name="Quotes Created" />
                  <Bar dataKey="accepted" fill="#0a8f87" name="Quotes Accepted" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="panel-card">
            <h2>Personal Shortcuts</h2>
            <div className="quick-actions">
              <Link to="/quotations">New Quotation</Link>
              <Link to="/customers">Manage Customers</Link>
              <Link to="/items">Item List</Link>
              <Link to="/settings">My Profile</Link>
            </div>
            <div className="productivity-tip" style={{ marginTop: '20px', padding: '15px', background: '#f0f9f8', borderRadius: '10px' }}>
              <h3>Productivity Tip</h3>
              <p style={{ fontSize: '0.9rem', color: '#446' }}>
                Follow up with customers within 24 hours of sending a quotation to increase acceptance rates by 30%.
              </p>
            </div>
          </article>
        </div>
      )}

      {user?.notifications?.showDashboardActivity !== false && (
        <article className="panel-card">
          <h2>Recent Activity</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Details</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((row) => (
                  <tr key={`${row.type}-${row.details}-${row.date}`}>
                    <td>{row.type}</td>
                    <td>{row.details}</td>
                    <td>{new Date(row.date).toISOString().slice(0, 10)}</td>
                    <td>{formatCurrency(row.amount, userCurrency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}
    </section>
  )
}

export default DashboardPage
