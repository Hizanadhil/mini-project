import { useEffect, useState } from 'react'
import { getRequest, postRequest } from '../lib/apiClient'

function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState({
    customerName: '',
    companyName: '',
    email: '',
    phone: '',
    address: '',
    gstNumber: '',
    notes: '',
  })
  const [error, setError] = useState('')

  const loadCustomers = () => {
    getRequest('/api/customers')
      .then((payload) => setCustomers(payload || []))
      .catch((requestError) => setError(requestError.message))
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const updateField = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await postRequest('/api/customers', form)
      setForm({
        customerName: '',
        companyName: '',
        email: '',
        phone: '',
        address: '',
        gstNumber: '',
        notes: '',
      })
      loadCustomers()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Customer Management</h1>
        <p>Add new customers, track customer history, and view contribution to revenue.</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="module-grid module-grid-2">
        <article className="panel-card">
          <h2>Add Customer</h2>
          <form className="grid-form" onSubmit={handleSubmit}>
            <input type="text" placeholder="Customer Name" value={form.customerName} onChange={updateField('customerName')} />
            <input type="text" placeholder="Company Name" value={form.companyName} onChange={updateField('companyName')} />
            <input type="email" placeholder="Email" value={form.email} onChange={updateField('email')} />
            <input type="tel" placeholder="Phone" value={form.phone} onChange={updateField('phone')} />
            <input type="text" placeholder="Address" value={form.address} onChange={updateField('address')} />
            <input type="text" placeholder="GST Number" value={form.gstNumber} onChange={updateField('gstNumber')} />
            <textarea placeholder="Notes" rows="4" value={form.notes} onChange={updateField('notes')} />
            <div className="button-row">
              <button type="submit">Save Customer</button>
            </div>
          </form>
        </article>

        <article className="panel-card">
          <h2>Customer Details Snapshot</h2>
          <div className="stack-list">
            <p>Total Customers: {customers.length}</p>
            <p>Recent Customer: {customers[0]?.customerName || 'N/A'}</p>
            <p>Latest Company: {customers[0]?.companyName || 'N/A'}</p>
            <p>Latest Email: {customers[0]?.email || 'N/A'}</p>
            <p>Latest Phone: {customers[0]?.phone || 'N/A'}</p>
          </div>
        </article>
      </div>

      <article className="panel-card">
        <h2>Customer List</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Company</th>
                <th>Email</th>
                <th>Phone</th>
                <th>GST Number</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((row) => (
                <tr key={row._id}>
                  <td>{row.customerName}</td>
                  <td>{row.companyName || '-'}</td>
                  <td>{row.email || '-'}</td>
                  <td>{row.phone || '-'}</td>
                  <td>{row.gstNumber || '-'}</td>
                  <td>{row.address || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default CustomersPage
