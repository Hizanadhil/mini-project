import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { getRequest, postRequest, putRequest } from '../lib/apiClient'
import { formatCurrency } from '../lib/formatters'

function InvoicesPage() {
  const { user } = useOutletContext()
  const [invoices, setInvoices] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadInvoices = () => {
    getRequest('/api/invoices')
      .then((payload) => setInvoices(payload || []))
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadInvoices()
  }, [])

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await putRequest(`/api/invoices/${id}`, { status: newStatus })
      setMessage(`Invoice updated to ${newStatus}`)
      loadInvoices()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleExportCSV = () => {
    const headers = ['Invoice ID', 'Customer', 'Project', 'Date', 'Due Date', 'Amount', 'Status']
    const rows = invoices.map(inv => [
      inv.invoiceId,
      inv.customerName,
      inv.projectName,
      new Date(inv.date).toLocaleDateString(),
      new Date(inv.dueDate).toLocaleDateString(),
      inv.finalTotal,
      inv.status
    ])

    const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoices_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  const userCurrency = user?.currency || 'USD'

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Invoice Management</h1>
        <p>Track payments, manage unpaid balances, and issue professional invoices.</p>
      </header>

      {error && <p className="form-error">{error}</p>}
      {message && <p className="form-success">{message}</p>}

      <article className="panel-card">
        <div className="flex-header-row">
          <h2>All Invoices</h2>
          <button type="button" className="small-button accent-button" onClick={handleExportCSV}>Export CSV</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Customer</th>
                <th>Project</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id}>
                  <td>{inv.invoiceId}</td>
                  <td>{inv.customerName}</td>
                  <td>{inv.projectName}</td>
                  <td>{new Date(inv.date).toLocaleDateString()}</td>
                  <td>{new Date(inv.dueDate).toLocaleDateString()}</td>
                  <td>{formatCurrency(inv.finalTotal, userCurrency)}</td>
                  <td>
                    <span className={`badge badge-${inv.status.toLowerCase().replace(' ', '-')}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td>
                    <div className="button-group-row">
                      {inv.status !== 'Paid' && (
                        <button 
                          className="small-btn accent-btn" 
                          onClick={() => handleStatusUpdate(inv._id, 'Paid')}
                        >
                          Mark Paid
                        </button>
                      )}
                      <button 
                        className="small-btn"
                        onClick={() => window.open(`/api/invoices/${inv._id}/pdf`, '_blank')}
                      >
                        PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default InvoicesPage
