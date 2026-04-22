import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { getRequest, postRequest, putRequest, deleteRequest } from '../lib/apiClient'
import { formatCurrency } from '../lib/formatters'

function ItemsPage() {
  const { user } = useOutletContext()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    basePrice: '',
    category: 'General',
    taxPercent: 0,
  })
  const [editingId, setEditingId] = useState(null)

  const loadItems = () => {
    getRequest('/api/items')
      .then((payload) => setItems(payload || []))
      .catch((requestError) => setError(requestError.message))
  }

  useEffect(() => {
    loadItems()
  }, [])

  const userCurrency = user?.currency || 'USD'

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (editingId) {
        await putRequest(`/api/items/${editingId}`, {
          ...form,
          basePrice: Number(form.basePrice),
          taxPercent: Number(form.taxPercent),
        })
        setMessage('Item updated successfully')
      } else {
        await postRequest('/api/items', {
          ...form,
          basePrice: Number(form.basePrice),
          taxPercent: Number(form.taxPercent),
        })
        setMessage('Item created successfully')
      }

      setForm({ name: '', description: '', basePrice: '', category: 'General', taxPercent: 0 })
      setEditingId(null)
      loadItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (item) => {
    setForm({
      name: item.name,
      description: item.description || '',
      basePrice: item.basePrice,
      category: item.category || 'General',
      taxPercent: item.taxPercent || 0,
    })
    setEditingId(item._id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return
    try {
      await deleteRequest(`/api/items/${id}`)
      setMessage('Item deleted successfully')
      loadItems()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Item Master</h1>
        <p>Manage your products and services central database for consistent pricing and easy quotation creation.</p>
      </header>

      {error && <p className="form-error">{error}</p>}
      {message && <p className="form-success">{message}</p>}

      <article className="panel-card">
        <h2>{editingId ? 'Edit Item' : 'Add New Item'}</h2>
        <form className="grid-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="name">Item Name</label>
            <input
              id="name"
              type="text"
              placeholder="e.g. Consulting Service"
              value={form.name}
              onChange={handleChange('name')}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="category">Category</label>
            <select id="category" value={form.category} onChange={handleChange('category')}>
              <option>General</option>
              <option>Products</option>
              <option>Services</option>
              <option>Materials</option>
              <option>Labor</option>
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="basePrice">Base Price</label>
            <input
              id="basePrice"
              type="number"
              placeholder="0.00"
              value={form.basePrice}
              onChange={handleChange('basePrice')}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="taxPercent">Default Tax %</label>
            <input
              id="taxPercent"
              type="number"
              placeholder="0"
              value={form.taxPercent}
              onChange={handleChange('taxPercent')}
            />
          </div>
          <div className="input-group full-width">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows="2"
              placeholder="Optional details about this item..."
              value={form.description}
              onChange={handleChange('description')}
            />
          </div>
          <div className="button-row">
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : editingId ? 'Update Item' : 'Save Item'}
            </button>
            {editingId && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEditingId(null)
                  setForm({ name: '', description: '', basePrice: '', category: 'General', taxPercent: 0 })
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </article>

      <article className="panel-card">
        <h2>Existing Items</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Base Price</th>
                <th>Tax %</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.name}</strong>
                    {item.description && <p className="small-desc">{item.description}</p>}
                  </td>
                  <td>{item.category}</td>
                  <td>{formatCurrency(item.basePrice, userCurrency)}</td>
                  <td>{item.taxPercent}%</td>
                  <td>
                    <button className="small-btn" onClick={() => handleEdit(item)}>
                      Edit
                    </button>{' '}
                    <button className="small-btn danger" onClick={() => handleDelete(item._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No items found. Add your first product or service above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default ItemsPage
