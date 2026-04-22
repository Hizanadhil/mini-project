import { useEffect, useState } from 'react'
import { getRequest, postRequest } from '../lib/apiClient'

function currency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
    Number(value || 0),
  )
}

function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    projectName: '',
    client: '',
    startDate: '',
    deadline: '',
    budget: '',
    status: '',
  })

  const loadProjects = () => {
    getRequest('/api/projects')
      .then((payload) => setProjects(payload || []))
      .catch((requestError) => setError(requestError.message))
  }

  useEffect(() => {
    loadProjects()
  }, [])

  const updateField = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await postRequest('/api/projects', {
        ...form,
        budget: Number(form.budget || 0),
      })

      setForm({
        projectName: '',
        client: '',
        startDate: '',
        deadline: '',
        budget: '',
        status: '',
      })
      loadProjects()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Project Tracking</h1>
        <p>Track milestones, control budgets, and review completion progress.</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="module-grid module-grid-2">
        <article className="panel-card">
          <h2>Add Project</h2>
          <form className="grid-form" onSubmit={handleSubmit}>
            <input type="text" placeholder="Project Name" value={form.projectName} onChange={updateField('projectName')} />
            <input type="text" placeholder="Client" value={form.client} onChange={updateField('client')} />
            <input type="date" aria-label="Start date" value={form.startDate} onChange={updateField('startDate')} />
            <input type="date" aria-label="Deadline" value={form.deadline} onChange={updateField('deadline')} />
            <input type="number" placeholder="Budget" value={form.budget} onChange={updateField('budget')} />
            <select value={form.status} onChange={updateField('status')}>
              <option value="" disabled>
                Status
              </option>
              <option>Pending</option>
              <option>Ongoing</option>
              <option>Completed</option>
            </select>
            <div className="button-row">
              <button type="submit">Save Project</button>
            </div>
          </form>
        </article>

        <article className="panel-card">
          <h2>Project Details Snapshot</h2>
          <div className="stack-list">
            <p>Tracked Projects: {projects.length}</p>
            <p>Latest Project: {projects[0]?.projectName || 'N/A'}</p>
            <p>Latest Client: {projects[0]?.client || 'N/A'}</p>
            <p>Budget: {projects[0] ? currency(projects[0].budget) : 'N/A'}</p>
            <p>Status: {projects[0]?.status || 'N/A'}</p>
          </div>
        </article>
      </div>

      <article className="panel-card">
        <h2>Manage Projects</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Client</th>
                <th>Start Date</th>
                <th>Deadline</th>
                <th>Budget</th>
                <th>Expenses</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((row) => (
                <tr key={row._id}>
                  <td>{row.projectName}</td>
                  <td>{row.client}</td>
                  <td>{new Date(row.startDate).toISOString().slice(0, 10)}</td>
                  <td>{new Date(row.deadline).toISOString().slice(0, 10)}</td>
                  <td>{currency(row.budget)}</td>
                  <td>{currency(row.expenses)}</td>
                  <td>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default ProjectsPage
