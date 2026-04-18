import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  loginRequest,
  saveSession,
  verifyRequest,
} from './lib/authClient'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'

function App() {
  const [status, setStatus] = useState('checking')
  const [user, setUser] = useState(() => getStoredUser())

  useEffect(() => {
    let isMounted = true
    const token = getStoredToken()

    if (!token) {
      setStatus('guest')
      return () => {
        isMounted = false
      }
    }

    verifyRequest(token)
      .then((payload) => {
        if (!isMounted) {
          return
        }

        setUser(payload.user)
        setStatus('authenticated')
      })
      .catch(() => {
        if (!isMounted) {
          return
        }

        clearSession()
        setUser(null)
        setStatus('guest')
      })

    return () => {
      isMounted = false
    }
  }, [])

  const authApi = useMemo(
    () => ({
      async login(credentials) {
        try {
          const payload = await loginRequest(credentials.email, credentials.password)
          saveSession(payload.token, payload.user)
          setUser(payload.user)
          setStatus('authenticated')
          return { ok: true }
        } catch (error) {
          return { ok: false, error: error.message }
        }
      },
      logout() {
        clearSession()
        setUser(null)
        setStatus('guest')
      },
    }),
    [],
  )

  if (status === 'checking') {
    return <main className="boot-screen">Loading your workspace...</main>
  }

  const isAuthenticated = status === 'authenticated'

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onLogin={authApi.login} />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <DashboardPage onLogout={authApi.logout} user={user} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
