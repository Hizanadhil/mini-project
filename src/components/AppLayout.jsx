import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { getStoredToken } from '../lib/authClient'

const sidebarItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/quotations', label: 'Quotations' },
  { to: '/customers', label: 'Customers' },
  { to: '/projects', label: 'Projects' },
  { to: '/items', label: 'Item Master' },
  { to: '/invoices', label: 'Invoices' },
  { to: '/expenses', label: 'Expenses' },
  { to: '/reports', label: 'Reports' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/settings', label: 'Settings' },
]

function AppLayout({ user, onLogout, onUpdateProfile }) {
  const navigate = useNavigate()
  const [themeSetting, setThemeSetting] = useState(() => localStorage.getItem('app-theme') || 'light')
  const [systemTheme, setSystemTheme] = useState(() => {
    if (typeof window === 'undefined') {
      return 'light'
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  const resolvedTheme = themeSetting === 'system' ? systemTheme : themeSetting

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handler)

    return () => {
      mediaQuery.removeEventListener('change', handler)
    }
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme)
    localStorage.setItem('app-theme', themeSetting)
  }, [resolvedTheme, themeSetting])

  const handleLogout = () => {
    onLogout()
    navigate('/login', { replace: true })
  }

  const handleThemeToggle = () => {
    setThemeSetting((previous) => {
      const effectivePrevious = previous === 'system' ? systemTheme : previous
      return effectivePrevious === 'light' ? 'dark' : 'light'
    })
  }

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null)
      return
    }

    const delayDebounceFn = setTimeout(() => {
      setIsSearching(true)
      fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`, {
        headers: { Authorization: `Bearer ${getStoredToken()}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setSearchResults(data)
          setIsSearching(false)
        })
        .catch(() => setIsSearching(false))
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [searchQuery])

  return (
    <main className="app-shell">
      <aside className="app-sidebar">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true" />
          <div>
            <p className="brand-name">Quotation Pilot</p>
            <p className="brand-subtitle">Admin Workspace</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <section className="app-main">
        <header className="app-topbar">
          <div className="topbar-search">
            <span>Search</span>
            <input
              id="global-search"
              type="search"
              placeholder="Find quotes, customers, items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoComplete="off"
            />
            {searchResults && (
              <div className="search-results-dropdown">
                {isSearching && <p className="search-empty">Searching...</p>}
                {!isSearching && (
                  <>
                    {searchResults.quotations?.length > 0 && (
                      <div className="search-group">
                        <div className="search-group-title">Quotations</div>
                        {searchResults.quotations.map((q) => (
                          <NavLink
                            key={q._id}
                            to="/quotations"
                            className="search-result-item"
                            onClick={() => setSearchQuery('')}
                          >
                            <strong>{q.quoteId}</strong>
                            <small>{q.customerName} - {q.status}</small>
                          </NavLink>
                        ))}
                      </div>
                    )}
                    {searchResults.customers?.length > 0 && (
                      <div className="search-group">
                        <div className="search-group-title">Customers</div>
                        {searchResults.customers.map((c) => (
                          <NavLink
                            key={c._id}
                            to="/customers"
                            className="search-result-item"
                            onClick={() => setSearchQuery('')}
                          >
                            <strong>{c.name}</strong>
                            <small>{c.email}</small>
                          </NavLink>
                        ))}
                      </div>
                    )}
                    {searchResults.items?.length > 0 && (
                      <div className="search-group">
                        <div className="search-group-title">Items</div>
                        {searchResults.items.map((i) => (
                          <NavLink
                            key={i._id}
                            to="/items"
                            className="search-result-item"
                            onClick={() => setSearchQuery('')}
                          >
                            <strong>{i.name}</strong>
                            <small>{i.category}</small>
                          </NavLink>
                        ))}
                      </div>
                    )}
                    {Object.values(searchResults).every((arr) => arr.length === 0) && (
                      <p className="search-empty">No results found for "{searchQuery}"</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="topbar-right">
            <button type="button" className="notification-button" onClick={handleThemeToggle}>
              {resolvedTheme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            {user?.notifications?.showNotificationIcon !== false && (
              <button type="button" className="notification-button" aria-label="Notifications">
                Notifications
              </button>
            )}
            <div className="profile-pill">
              <span className="avatar-circle">{user?.name?.slice(0, 1) || 'A'}</span>
              <div>
                <p>{user?.name || 'Admin User'}</p>
                <small>{user?.email || 'admin@quotationhub.com'}</small>
              </div>
            </div>
          </div>
        </header>

        <div className="page-body">
          <Outlet
            context={{
              user,
              themeSetting,
              resolvedTheme,
              setThemeSetting,
              toggleTheme: handleThemeToggle,
              updateProfile: onUpdateProfile,
            }}
          />
        </div>
      </section>
    </main>
  )
}

export default AppLayout
