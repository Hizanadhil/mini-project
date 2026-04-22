import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { countries } from '../lib/countries'
import { currencies } from '../lib/currencies'

function SettingsPage() {
  const { user, updateProfile, themeSetting, resolvedTheme, setThemeSetting } = useOutletContext()
  const [fullName, setFullName] = useState(user?.name || '')
  const [sex, setSex] = useState(user?.sex || '')
  const [region, setRegion] = useState(user?.region || '')
  const [currency, setCurrency] = useState(user?.currency || 'USD')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Company State
  const [companyName, setCompanyName] = useState(user?.company?.name || '')
  const [companyAddress, setCompanyAddress] = useState(user?.company?.address || '')
  const [companyGst, setCompanyGst] = useState(user?.company?.gstNumber || '')
  const [companyEmail, setCompanyEmail] = useState(user?.company?.email || '')
  const [companyRegion, setCompanyRegion] = useState(user?.company?.region || '')

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    const result = await updateProfile(fullName, sex, user?.notifications, region, user?.company, currency)
    setLoading(false)
    if (result.ok) {
      setMessage('Profile updated successfully!')
    } else {
      setMessage(`Error: ${result.error}`)
    }
  }

  const handleSaveCompanyInfo = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    const newCompany = {
      name: companyName,
      address: companyAddress,
      gstNumber: companyGst,
      email: companyEmail,
      region: companyRegion,
    }
    const result = await updateProfile(fullName, sex, user?.notifications, region, newCompany, currency)
    setLoading(false)
    if (result.ok) {
      setMessage('Company information saved successfully!')
    } else {
      setMessage(`Error: ${result.error}`)
    }
  }

  return (
    <section className="module-page">
      <header className="module-header">
        <h1>Settings</h1>
        <p>Manage profile, company details, email preferences, theme, and notifications.</p>
      </header>

      {message && <p className={message.startsWith('Error') ? 'error-text' : 'success-text'}>{message}</p>}

      <div className="module-grid module-grid-2">
        <article className="panel-card">
          <h2>Profile Settings</h2>
          <form className="grid-form" onSubmit={handleUpdateProfile}>
            <div className="input-group">
              <label htmlFor="fullName">Admin Name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Enter admin name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="sex">Sex</label>
              <select id="sex" value={sex} onChange={(e) => setSex(e.target.value)}>
                <option value="">Select Sex</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="region">Region / Country</label>
              <select id="region" value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">Select Country</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="currency">Preferred Currency</label>
              <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {currencies.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="email">Email (Cannot be changed)</label>
              <input type="email" id="email" value={user?.email || ''} readOnly disabled />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Admin Name'}
            </button>
          </form>
        </article>

        <article className="panel-card">
          <h2>Company Information</h2>
          <form className="grid-form" onSubmit={handleSaveCompanyInfo}>
            <div className="input-group">
              <label htmlFor="companyName">Company Name</label>
              <input
                id="companyName"
                type="text"
                placeholder="Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="companyAddress">Address</label>
              <input
                id="companyAddress"
                type="text"
                placeholder="Address"
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="companyGst">GST Number</label>
              <input
                id="companyGst"
                type="text"
                placeholder="GST Number"
                value={companyGst}
                onChange={(e) => setCompanyGst(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="companyEmail">Contact Email</label>
              <input
                id="companyEmail"
                type="email"
                placeholder="Contact Email"
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="companyRegion">Company Region</label>
              <select
                id="companyRegion"
                value={companyRegion}
                onChange={(e) => setCompanyRegion(e.target.value)}
              >
                <option value="">Select Country</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="companyLogo">Company Logo</label>
              <input 
                id="companyLogo" 
                type="file" 
                accept="image/*" 
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const newCompany = { ...user.company, logo: reader.result };
                      updateProfile(fullName, sex, user.notifications, region, newCompany, currency, user.taxes);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {user?.company?.logo && (
                <div className="logo-preview-box">
                  <img src={user.company.logo} alt="Company Logo Preview" style={{ maxWidth: '120px', marginTop: '10px' }} />
                </div>
              )}
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Company Info'}
            </button>
          </form>
        </article>
      </div>

      <article className="panel-card">
        <h2>Notification Settings</h2>
        <p className="panel-desc">Control what alerts you receive and where they appear.</p>
        <div className="settings-list">
          <div className="setting-item">
            <div className="setting-info">
              <strong>Dashboard Activity</strong>
              <p>Show recent business activity on your dashboard page.</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={user?.notifications?.showDashboardActivity !== false}
                onChange={(e) =>
                  updateProfile(fullName, sex, {
                    ...user?.notifications,
                    showDashboardActivity: e.target.checked,
                  }, region, user?.company, currency)
                }
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <strong>Notification Icon</strong>
              <p>Show the notification bell in the top navigation bar.</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={user?.notifications?.showNotificationIcon !== false}
                onChange={(e) =>
                  updateProfile(fullName, sex, {
                    ...user?.notifications,
                    showNotificationIcon: e.target.checked,
                  }, region, user?.company, currency)
                }
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <strong>Email Alerts</strong>
              <p>Receive email updates for important account activities.</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={user?.notifications?.emailAlerts !== false}
                onChange={(e) =>
                  updateProfile(fullName, sex, {
                    ...user?.notifications,
                    emailAlerts: e.target.checked,
                  }, region, user?.company, currency)
                }
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </article>

      <div className="module-grid module-grid-3">
        <article className="panel-card compact-card">
          <h3>Email Settings</h3>
          <p>Configure SMTP and quotation email templates.</p>
        </article>
        <article className="panel-card compact-card">
          <h3>Theme Settings</h3>
          <p>Switch the application appearance between light and dark mode.</p>
          <p>Current active theme: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}</p>
          <div className="button-row">
            <button
              type="button"
              className={themeSetting === 'light' ? 'theme-choice active' : 'theme-choice'}
              onClick={() => setThemeSetting('light')}
            >
              Light Mode
            </button>
            <button
              type="button"
              className={themeSetting === 'dark' ? 'theme-choice active' : 'theme-choice'}
              onClick={() => setThemeSetting('dark')}
            >
              Dark Mode
            </button>
            <button
              type="button"
              className={themeSetting === 'system' ? 'theme-choice active' : 'theme-choice'}
              onClick={() => setThemeSetting('system')}
            >
              System Mode
            </button>
          </div>
        </article>
        <article className="panel-card compact-card">
          <h3>Notification Settings</h3>
          <p>Choose in-app and email alerts for approvals and expenses.</p>
        </article>
      </div>

      <article className="panel-card">
        <h2>Tax Settings</h2>
        <p className="panel-desc">Define standard tax rates (VAT, GST, etc.) to use in your quotations.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tax Name</th>
                <th>Rate (%)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {(user?.taxes || []).map((t, idx) => (
                <tr key={idx}>
                  <td>{t.name}</td>
                  <td>{t.percentage}%</td>
                  <td>
                    <button 
                      type="button" 
                      className="small-btn danger" 
                      onClick={() => {
                        const newTaxes = user.taxes.filter((_, i) => i !== idx);
                        updateProfile(fullName, sex, user.notifications, region, user.company, currency, newTaxes);
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td>
                  <input id="new-tax-name" type="text" placeholder="e.g. GST" />
                </td>
                <td>
                  <input id="new-tax-rate" type="number" placeholder="18" />
                </td>
                <td>
                  <button 
                    type="button" 
                    className="small-btn" 
                    onClick={() => {
                      const name = document.getElementById('new-tax-name').value;
                      const rate = document.getElementById('new-tax-rate').value;
                      if (!name || !rate) return;
                      const newTaxes = [...(user.taxes || []), { name, percentage: Number(rate) }];
                      updateProfile(fullName, sex, user.notifications, region, user.company, currency, newTaxes);
                      document.getElementById('new-tax-name').value = '';
                      document.getElementById('new-tax-rate').value = '';
                    }}
                  >
                    Add Tax
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

export default SettingsPage
