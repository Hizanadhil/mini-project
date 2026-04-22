import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'

function RegisterPage({ onRegister }) {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!fullName.trim() || !email.trim() || password.length < 6 || !role) {
      setError('Please fill all fields with a valid password.')
      return
    }

    try {
      const result = await onRegister({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      })

      if (!result.ok) {
        setError(result.error || 'Unable to register account.')
        return
      }

      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <p className="auth-label">Register</p>
        <h1>Create your account</h1>
        <p className="auth-copy">Set up a new user profile for quotation management access.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            minLength="6"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <select value={role} onChange={(event) => setRole(event.target.value)} required>
            <option value="" disabled>
              Select Role
            </option>
            <option>Admin</option>
            <option>Employee</option>
          </select>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit">Create Account</button>
        </form>

        <p className="auth-links">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  )
}

export default RegisterPage
