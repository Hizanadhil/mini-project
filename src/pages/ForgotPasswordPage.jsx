import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { forgotPasswordRequest } from '../lib/authClient'

function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = await forgotPasswordRequest(email.trim().toLowerCase())
      setMessage(payload.message || 'Reset request sent.')
      setError('')
      setTimeout(() => navigate('/login', { replace: true }), 1400)
    } catch (requestError) {
      setError(requestError.message)
      setMessage('')
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <p className="auth-label">Forgot Password</p>
        <h1>Reset password</h1>
        <p className="auth-copy">Enter your account email and follow reset instructions.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          {error ? <p className="form-error">{error}</p> : null}
          {message ? <p className="auth-copy">{message}</p> : null}
          <button type="submit">Send Reset Link</button>
        </form>

        <p className="auth-links">
          Back to <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  )
}

export default ForgotPasswordPage
