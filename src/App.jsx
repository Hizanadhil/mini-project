import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  loginRequest,
  registerRequest,
  saveSession,
  updateProfileRequest,
  verifyRequest,
} from './lib/authClient'
import AppLayout from './components/AppLayout'
import AnalyticsPage from './pages/AnalyticsPage'
import CustomersPage from './pages/CustomersPage'
import DashboardPage from './pages/DashboardPage'
import ExpensesPage from './pages/ExpensesPage'
import ItemsPage from './pages/ItemsPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LoginPage from './pages/LoginPage'
import InvoicesPage from './pages/InvoicesPage'
import ProjectsPage from './pages/ProjectsPage'
import QuotationsPage from './pages/QuotationsPage'
import RegisterPage from './pages/RegisterPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'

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
      async register(input) {
        try {
          const payload = await registerRequest(input.fullName, input.email, input.password, input.role)
          saveSession(payload.token, payload.user)
          setUser(payload.user)
          setStatus('authenticated')
          return { ok: true }
        } catch (error) {
          return { ok: false, error: error.message }
        }
      },
      async updateProfile(fullName, sex, notifications, region, company, currency, taxes) {
        try {
          const payload = await updateProfileRequest(fullName, sex, notifications, region, company, currency, taxes)
          const token = getStoredToken()
          saveSession(token, payload.user)
          setUser(payload.user)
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
        path="/register"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage onRegister={authApi.register} />
        }
      />
      <Route
        path="/forgot-password"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <ForgotPasswordPage />
        }
      />
      <Route
        element={
          isAuthenticated ? (
            <AppLayout onLogout={authApi.logout} user={user} onUpdateProfile={authApi.updateProfile} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/quotations" element={<QuotationsPage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/items" element={<ItemsPage />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/expenses" element={<ExpensesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
        }
      />
    </Routes>
  )
}

export default App
