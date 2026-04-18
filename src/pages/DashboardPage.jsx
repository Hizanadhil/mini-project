const bubblePoints = [
  {
    id: 'zoom',
    label: 'Zoom',
    days: '36 days',
    amount: '$88,100',
    value: '57k',
    className: 'b1',
  },
  {
    id: 'apple',
    label: 'Apple',
    days: '20 days',
    amount: '$54,900',
    value: '54k',
    className: 'b2',
  },
  {
    id: 'google',
    label: 'Google',
    days: '42 days',
    amount: '$64,300',
    value: '64k',
    className: 'b3',
  },
  {
    id: 'zendesk',
    label: 'Zendesk',
    days: '31 days',
    amount: '$52,800',
    value: '52k',
    className: 'b4',
  },
  {
    id: 'hubspot',
    label: 'HubSpot',
    days: '44 days',
    amount: '$64,500',
    value: '64k',
    className: 'b5',
  },
  {
    id: 'asana',
    label: 'Asana',
    days: '15 days',
    amount: '$54,600',
    value: '54k',
    className: 'b6',
  },
  {
    id: 'mule',
    label: 'MuleSoft',
    days: '14 days',
    amount: '$34,200',
    value: '34k',
    className: 'b7',
  },
  {
    id: 'notion',
    label: 'Notion',
    days: '7 days',
    amount: '$28,700',
    value: '28k',
    className: 'b8',
  },
  {
    id: 'salesforce',
    label: 'Salesforce',
    days: '52 days',
    amount: '$152,000',
    value: '152k',
    className: 'b9',
  },
]

function DashboardPage({ onLogout, user }) {
  const renewalRows = [
    ['Apple', 72, 85],
    ['Google', 66, 73],
    ['Zoom', 58, 80],
    ['Zendesk', 51, 67],
    ['HP', 71, 79],
    ['Zenfit', 59, 81],
    ['Asana', 77, 84],
    ['Lapio', 53, 69],
    ['MuleSoft', 39, 44],
  ]

  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        <div className="logo-row">
          <div className="logo-mark" aria-hidden="true" />
          <span>QuoteFlow</span>
        </div>

        <div className="search-mini">Quick search</div>

        <nav className="menu-group">
          <p>DASHBOARD</p>
          <button className="menu-item active" type="button">
            Dashboards
          </button>
        </nav>

        <nav className="menu-group">
          <p>REVENUE BUILDING</p>
          <button className="menu-item" type="button">
            Bundle Builder
          </button>
          <button className="menu-item" type="button">
            Quote Builder
          </button>
        </nav>

        <nav className="menu-group">
          <p>LIFECYCLE MANAGEMENT</p>
          <button className="menu-item" type="button">
            Customers
          </button>
          <button className="menu-item" type="button">
            Quotes
          </button>
          <button className="menu-item" type="button">
            Orders
          </button>
          <button className="menu-item" type="button">
            Assets
          </button>
          <button className="menu-item" type="button">
            Provisioning
          </button>
        </nav>

        <nav className="menu-group">
          <p>REVENUE MANAGER</p>
          <button className="menu-item" type="button">
            Revenue Schedules
          </button>
          <button className="menu-item" type="button">
            Billing Schedules
          </button>
        </nav>

        <button className="logout-link" type="button" onClick={onLogout}>
          Log out
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="topbar">
          <div className="searchbar">Search for products, accounts, orders or subscriptions</div>
          <div className="profile">
            <span className="avatar">CZ</span>
            <span>{user?.name || 'Cheng Zou'}</span>
          </div>
        </header>

        <div className="heading-row">
          <div>
            <h1>Quote Dashboard</h1>
            <p>Welcome back {user?.name?.split(' ')[0] || 'Cheng'}</p>
          </div>
          <div className="chip-row">
            <button type="button" className="chip active">
              1Y
            </button>
            <button type="button" className="chip">
              2Y
            </button>
            <button type="button" className="chip">
              Add data
            </button>
            <button type="button" className="chip">
              Recent activity
            </button>
          </div>
        </div>

        <section className="grid-top">
          <article className="card metrics-card">
            <div className="metric-block">
              <div className="metric-head">
                <h2>New Quotes</h2>
                <span>46 Quotes</span>
              </div>
              <div className="kpi-row">
                <div>
                  <small>TCV</small>
                  <strong>$ 854,000</strong>
                </div>
                <div>
                  <small>ACV</small>
                  <strong>$ 280,000</strong>
                </div>
              </div>
            </div>
            <div className="metric-block">
              <div className="metric-head">
                <h2>Closed Quotes</h2>
                <span>48 Quotes</span>
              </div>
              <div className="kpi-row">
                <div>
                  <small>TCV</small>
                  <strong>$ 570,000</strong>
                </div>
                <div>
                  <small>ACV</small>
                  <strong>$ 146,000</strong>
                </div>
              </div>
            </div>
          </article>

          <article className="card bubble-card">
            <div className="bubble-head">
              <h2>Stalled Quotes</h2>
              <p>
                <strong>10 Quotes</strong>
                <span>$421,000</span>
              </p>
            </div>
            <div className="bubble-plot">
              {bubblePoints.map((point) => (
                <button
                  key={point.id}
                  type="button"
                  className={`bubble ${point.className}`}
                  aria-label={`${point.label} amount ${point.amount}`}
                >
                  <span>{point.value}</span>
                  <span className="bubble-tooltip">
                    <strong>{point.label}</strong>
                    <small>Stalled: {point.days}</small>
                    <small>Amount: {point.amount}</small>
                  </span>
                </button>
              ))}
            </div>
          </article>
        </section>

        <section className="grid-bottom">
          <article className="card goal-card">
            <h2>Goal Achieved</h2>
            <div className="goal-content">
              <div>
                <strong>$ 55,200</strong>
                <p>Achieved</p>
              </div>
              <div className="donut-wrap">
                <div className="donut-core">
                  <span>10</span>
                  <small>DAYS LEFT</small>
                </div>
              </div>
              <div className="goal-remain">
                <strong>$ 23,000</strong>
                <p>Remaining goal</p>
              </div>
            </div>
          </article>

          <article className="card renewals-card">
            <div className="renew-head">
              <h2>Upcoming Renewals</h2>
              <button type="button" className="chip active">
                1M
              </button>
            </div>
            <div className="renew-list">
              {renewalRows.map(([name, first, second]) => (
                <div className="renew-row" key={name}>
                  <span>{name}</span>
                  <div className="line-track">
                    <i style={{ width: `${first}%` }} />
                    <b style={{ width: `${second}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      </section>
    </main>
  )
}

export default DashboardPage
