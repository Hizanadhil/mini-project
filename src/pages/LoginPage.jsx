import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    const normalizedEmail = email.trim().toLowerCase()
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)

    if (!isValidEmail) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setError('')
    setIsSubmitting(true)

    const result = await onLogin({ email: normalizedEmail, password })
    setIsSubmitting(false)

    if (!result.ok) {
      setError(result.error || 'Unable to sign in at the moment.')
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <main className="auth-screen">
      <div className="auth-card">
        <p className="auth-label">Quotation Hub</p>
        <h1>Welcome back</h1>
        <p className="auth-copy">Sign in to access your quotation and expense dashboard.</p>
        <p className="auth-demo">
          Demo credentials: <strong>admin@quotationhub.com</strong> / <strong>Quote@12345</strong>
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/register">Register</Link>
        </p>
      </div>
    </main>
  )
}

export default LoginPage
