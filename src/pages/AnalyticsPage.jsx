import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getRequest } from '../lib/apiClient'

function currency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
    Number(value || 0),
  )
}

function AnalyticsPage() {
  const [cards, setCards] = useState({
    predictedMonthlyExpense: 0,
    predictedProfit: 0,
    recommendedQuotationAmount: 0,
  })
  const [forecast, setForecast] = useState([])
  const [insights, setInsights] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getRequest('/api/analytics/predictions'), getRequest('/api/analytics/insights')])
      .then(([predictionPayload, insightsPayload]) => {
        setCards(predictionPayload.cards || cards)
        setForecast(predictionPayload.forecast || [])
        setInsights(insightsPayload.insights || [])
      })
      .catch((requestError) => setError(requestError.message))
  }, [])

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Analytics and AI Insights</h1>
        <p>Forecast expenses, predict profits, and detect unusual spending patterns.</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="module-grid module-grid-3">
        <article className="panel-card compact-card">
          <h3>Predicted Monthly Expense</h3>
          <strong>{currency(cards.predictedMonthlyExpense)}</strong>
          <p>Projected cost for the upcoming operational month.</p>
        </article>
        <article className="panel-card compact-card">
          <h3>Predicted Profit</h3>
          <strong>{currency(cards.predictedProfit)}</strong>
          <p>Expected net outcome after current trends.</p>
        </article>
        <article className="panel-card compact-card">
          <h3>Recommended Quote Amount</h3>
          <strong>{currency(cards.recommendedQuotationAmount)}</strong>
          <p>Suggested baseline for comparable projects.</p>
        </article>
      </div>

      <article className="panel-card">
        <h2>Forecast Graphs</h2>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={forecast}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe8f0" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="expense" stroke="#2d668f" fill="#96bfd9" />
              <Area type="monotone" dataKey="revenue" stroke="#0a8f87" fill="#9dd9cc" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="panel-card">
        <h2>AI Suggestions</h2>
        <ul className="insight-list">
          {insights.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </article>
    </section>
  )
}

export default AnalyticsPage
