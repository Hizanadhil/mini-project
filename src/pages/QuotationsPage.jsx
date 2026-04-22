import { useEffect, useState } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import { getRequest, postRequest, putRequest } from '../lib/apiClient'
import { formatCurrency } from '../lib/formatters'

function QuotationsPage() {
  const { user } = useOutletContext()
  const navigate = useNavigate()
  const [quotes, setQuotes] = useState([])
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    projectName: '',
    date: '',
    expiryDate: '',
    itemName: '',
    quantity: 1,
    unitPrice: '',
    taxPercent: 0,
    discountPercent: 0,
  })

  const loadQuotes = () => {
    getRequest('/api/quotations')
      .then((payload) => setQuotes(payload || []))
      .catch((requestError) => setError(requestError.message))
  }

  useEffect(() => {
    loadQuotes()
  }, [])

  const updateField = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }))
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await postRequest('/api/quotations', {
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        projectName: form.projectName,
        date: form.date,
        expiryDate: form.expiryDate,
        status: 'Draft',
        items: [
          {
            itemName: form.itemName,
            quantity: Number(form.quantity || 1),
            unitPrice: Number(form.unitPrice || 0),
            taxPercent: Number(form.taxPercent || 0),
            discountPercent: Number(form.discountPercent || 0),
          },
        ],
      })

      setForm({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        projectName: '',
        date: '',
        expiryDate: '',
        itemName: '',
        quantity: 1,
        unitPrice: '',
        taxPercent: 0,
        discountPercent: 0,
      })

      loadQuotes()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const handleDownloadPdf = (quoteId) => {
    window.open(`/api/quotations/${quoteId}/pdf`, '_blank', 'noopener,noreferrer')
  }

  const handleEmailQuote = async (quoteId) => {
    try {
      await postRequest(`/api/quotations/${quoteId}/email`, {})
      loadQuotes()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await putRequest(`/api/quotations/${id}`, { status: newStatus })
      setMessage(`Quotation marked as ${newStatus}`)
      loadQuotes()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const [message, setMessage] = useState('')

  const handleConvertInvoice = async (quote) => {
    try {
      await postRequest('/api/invoices', {
        ...quote,
        quoteId: quote.quoteId,
        status: 'Unpaid'
      })
      setMessage(`Quotation ${quote.quoteId} successfully converted to Invoice!`)
      navigate('/invoices')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleExportCSV = () => {
    const headers = ['Quote ID', 'Customer', 'Project', 'Date', 'Amount', 'Status']
    const rows = quotes.map(q => [
      q.quoteId,
      q.customerName,
      q.projectName,
      new Date(q.date).toLocaleDateString(),
      q.finalTotal,
      q.status
    ])

    const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `quotations_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  const userCurrency = user?.currency || 'USD'

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Quotation Management</h1>
        <p>Create quotations, manage statuses, and review full quotation details.</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}
      {message ? <p className="form-success">{message}</p> : null}

      <article className="panel-card">
        <h2>Create Quotation</h2>
        <form className="grid-form" onSubmit={handleCreate}>
          <input type="text" placeholder="Customer Name" value={form.customerName} onChange={updateField('customerName')} />
          <input type="email" placeholder="Customer Email" value={form.customerEmail} onChange={updateField('customerEmail')} />
          <input type="tel" placeholder="Customer Phone" value={form.customerPhone} onChange={updateField('customerPhone')} />
          <input type="text" placeholder="Project Name" value={form.projectName} onChange={updateField('projectName')} />
          <input type="date" aria-label="Quotation date" value={form.date} onChange={updateField('date')} />
          <input type="date" aria-label="Expiry date" value={form.expiryDate} onChange={updateField('expiryDate')} />
          <input type="text" placeholder="Item Name" value={form.itemName} onChange={updateField('itemName')} />
          <input type="number" placeholder="Quantity" value={form.quantity} onChange={updateField('quantity')} />
          <input type="number" placeholder="Unit Price" value={form.unitPrice} onChange={updateField('unitPrice')} />
          <input type="number" placeholder="Tax %" value={form.taxPercent} onChange={updateField('taxPercent')} />
          <input
            type="number"
            placeholder="Discount %"
            value={form.discountPercent}
            onChange={updateField('discountPercent')}
          />
          <div className="button-row">
            <button type="submit">Save</button>
          </div>
        </form>
      </article>

      <article className="panel-card">
        <div className="flex-header-row">
          <h2>Manage Quotations</h2>
          <button type="button" className="small-button accent-button" onClick={handleExportCSV}>Export CSV</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Quote ID</th>
                <th>Customer</th>
                <th>Project</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((row) => (
                <tr key={row._id}>
                  <td>{row.quoteId}</td>
                  <td>{row.customerName}</td>
                  <td>{row.projectName}</td>
                  <td>{new Date(row.date).toISOString().slice(0, 10)}</td>
                  <td>{formatCurrency(row.finalTotal, userCurrency)}</td>
                  <td>
                    <span className={`badge badge-${row.status.toLowerCase()}`}>
                      {row.status}
                    </span>
                  </td>
                  <td>
                    <div className="button-group-row">
                      <button type="button" className="small-btn" onClick={() => handleDownloadPdf(row._id)}>
                        PDF
                      </button>
                      <button type="button" className="small-btn" onClick={() => handleEmailQuote(row._id)}>
                        Email
                      </button>
                      {row.status !== 'Accepted' && row.status !== 'Rejected' && (
                        <>
                          <button 
                            type="button" 
                            className="small-btn accent-btn" 
                            onClick={() => handleStatusUpdate(row._id, 'Accepted')}
                          >
                            Accept
                          </button>
                          <button 
                            type="button" 
                            className="small-btn danger-btn" 
                            onClick={() => handleStatusUpdate(row._id, 'Rejected')}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {row.status === 'Accepted' && (
                        <button 
                          type="button" 
                          className="small-btn warning-btn" 
                          onClick={() => handleConvertInvoice(row)}
                        >
                          Invoice
                        </button>
                      )}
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

export default QuotationsPage
