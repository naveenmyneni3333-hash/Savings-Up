import { useState } from 'react'
import { FiTrendingDown, FiTrendingUp, FiZap, FiPieChart, FiRefreshCw, FiAlertCircle, FiDownload } from 'react-icons/fi'
import Header   from './components/Header'
import AuthPage from './components/AuthPage'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import useTransactions from './hooks/useTransactions'
import useAccounts     from './hooks/useAccounts'
import { authApi, exportApi } from './api/api'
import './App.css'

function greeting(name = 'User') {
  const h = new Date().getHours()
  const g = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'
  return `${g}, ${name}`
}

const PAGE_META = {
  home:         { title: 'Dashboard',          description: 'Your key finance metrics at a glance.' },
  transactions: { title: 'Transaction Details', description: 'Review and manage your transaction history.' },
  about:        { title: 'About Company',       description: 'Save Up is a premium finance tracker.' },
  terms:        { title: 'Terms & Conditions',  description: 'Your financial data stays private.' },
  profile:      { title: 'Profile',             description: 'Manage your account and finance summary.' },
}

function loadUser() {
  try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [authView, setAuthView]       = useState('login')
  const [currentUser, setCurrentUser] = useState(loadUser)
  const [authMessage, setAuthMessage] = useState('')
  const [filter, setFilter]           = useState('all')

  const { accounts }                                                    = useAccounts()
  const { transactions, summary, loading, error, addTransaction,
          deleteTransaction, refetch }                                   = useTransactions()

  const pageInfo = PAGE_META[currentPage] || PAGE_META.home

  // ── Auth handlers ──
  const handleLogin = async ({ email, password }) => {
    const data = await authApi.login({ email, password })
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setCurrentUser(data.user)
    setCurrentPage('home')
    setAuthMessage('')
  }

  const handleSignup = async ({ name, email, password }) => {
    await authApi.signup({ name, email, password })
    setAuthMessage('Signup successful. Please login.')
    setAuthView('login')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setCurrentUser(null)
    setCurrentPage('home')
    setAuthView('login')
    setAuthMessage('You have logged out successfully.')
  }

  const handleAdd = async (formData) => {
    try { await addTransaction(formData) }
    catch (err) { console.error('Failed to save transaction:', err.message) }
  }

  const handleDelete = async (id) => {
    try { await deleteTransaction(id) }
    catch (err) { console.error('Failed to delete transaction:', err.message) }
  }

  const monthIn  = parseFloat(summary?.total_income  || 0)
  const monthOut = parseFloat(summary?.total_expense || 0)
  const savings  = parseFloat(summary?.net_savings   || 0)
  const txnCount = parseInt(summary?.total_transactions || transactions.length)

  const filtered = filter === 'all' ? transactions : transactions.filter((t) => t.type === filter)

  if (!currentUser) {
    return (
      <AuthPage
        view={authView}
        onSwitch={(mode) => { setAuthView(mode); setAuthMessage('') }}
        onLogin={handleLogin}
        onSignup={handleSignup}
        message={authMessage}
      />
    )
  }

  return (
    <div className="app-wrapper">
      <Header
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onLogout={handleLogout}
        userName={currentUser.name}
      />

      <div className="app dashboard-page">
        <main className="main">
          {/* ── Page Header ── */}
          <div className="main-header">
            <div className="header-left">
              <p className="greeting">{greeting(currentUser.name)} 👋</p>
              <h1 className="page-title">{pageInfo.title}</h1>
              <p className="page-subtitle">{pageInfo.description}</p>
              <p className="date-label">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="header-actions">
              <button className="refresh-btn" onClick={refetch} disabled={loading} title="Refresh from server">
                <FiRefreshCw size={14} className={loading ? 'spin' : ''} />
                {loading ? 'Syncing…' : 'Refresh'}
              </button>
            </div>
          </div>

          {/* ── Global Error Banner ── */}
          {error && (
            <div className="error-banner">
              <FiAlertCircle size={15} />
              <span>Backend error: {error}</span>
              <button onClick={refetch}>Retry</button>
            </div>
          )}

          {currentPage === 'home' && (
            <>
              {/* ── Stats Row ── */}
              <div className="stats-row">
                <div className="stat-card blue">
                  <div className="stat-icon"><FiTrendingUp size={18} /></div>
                  <div>
                    <p className="stat-label">This Month Income</p>
                    <p className="stat-val">₹{monthIn.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="stat-card red">
                  <div className="stat-icon"><FiTrendingDown size={18} /></div>
                  <div>
                    <p className="stat-label">This Month Spent</p>
                    <p className="stat-val">₹{monthOut.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="stat-card green">
                  <div className="stat-icon"><FiZap size={18} /></div>
                  <div>
                    <p className="stat-label">Net Savings</p>
                    <p className={`stat-val ${savings >= 0 ? 'positive' : 'negative'}`}>
                      ₹{Math.abs(savings).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <div className="stat-card purple">
                  <div className="stat-icon"><FiPieChart size={18} /></div>
                  <div>
                    <p className="stat-label">Transactions</p>
                    <p className="stat-val">{txnCount}</p>
                  </div>
                </div>
              </div>

              {/* ── Add Transaction Form ── */}
              <TransactionForm accounts={accounts} onAdd={handleAdd} />
            </>
          )}

          {(currentPage === 'home' || currentPage === 'transactions') && (
            <>
              {transactions.length > 0 && (
                <div className="filter-bar">
                  <p className="filter-label">Transactions</p>
                  <div className="filter-tabs">
                    {[
                      { key: 'all',    icon: <FiZap size={12}/>,          label: 'All' },
                      { key: 'debit',  icon: <FiTrendingDown size={12}/>,  label: 'Expenses' },
                      { key: 'credit', icon: <FiTrendingUp size={12}/>,    label: 'Income' },
                    ].map(({ key, icon, label }) => (
                      <button key={key}
                        className={`filter-tab ${filter === key ? 'active' : ''} ${key}`}
                        onClick={() => setFilter(key)}>
                        {icon} {label}
                        <span className="tab-count">
                          {key === 'all' ? transactions.length : transactions.filter(t => t.type === key).length}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && !transactions.length ? (
                <div className="loading-state">
                  <FiRefreshCw size={24} className="spin" />
                  <p>Loading transactions…</p>
                </div>
              ) : (
                <TransactionList transactions={filtered} onDelete={handleDelete} />
              )}
            </>
          )}

          {currentPage === 'about' && (
            <section className="info-page about-page">
              <div className="info-card">
                <div className="about-hero">
                  <div>
                    <span className="badge">Trusted finance tracking</span>
                    <h2>Built for smarter money habits.</h2>
                    <p>Save Up helps you manage spending, build stronger budgets, and spot savings opportunities in real time.</p>
                  </div>
                </div>
                <div className="info-grid">
                  <div className="feature-card"><p className="feature-title">Instant expense capture</p><p className="feature-text">Record every transaction in seconds.</p></div>
                  <div className="feature-card"><p className="feature-title">Automatic categorization</p><p className="feature-text">Expenses grouped into meaningful categories.</p></div>
                  <div className="feature-card"><p className="feature-title">Neon PostgreSQL backend</p><p className="feature-text">All data persisted securely in the cloud.</p></div>
                  <div className="feature-card"><p className="feature-title">Personalized insights</p><p className="feature-text">Monthly summaries powered by real SQL aggregations.</p></div>
                </div>
              </div>
            </section>
          )}

          {currentPage === 'terms' && (
            <section className="info-page terms-page">
              <div className="info-card">
                <h2>Terms & Conditions</h2>
                <p>Save Up is committed to protecting your financial data.</p>
                <div className="terms-section">
                  <h3 className="terms-heading">Privacy and data handling</h3>
                  <ul className="terms-list">
                    <li className="term-item"><p className="term-title">Cloud storage</p><p>Transactions are stored securely in Neon PostgreSQL.</p></li>
                    <li className="term-item"><p className="term-title">No data sharing</p><p>We never sell or share your information.</p></li>
                  </ul>
                </div>
              </div>
            </section>
          )}

          {currentPage === 'profile' && (
            <section className="info-page">
              <div className="info-card">
                <h2>Profile</h2>
                <div className="profile-summary">
                  <p><strong>Name:</strong> {currentUser.name}</p>
                  <p><strong>Email:</strong> {currentUser.email}</p>
                  <p><strong>Total Transactions:</strong> {txnCount}</p>
                  <p><strong>This Month Income:</strong> ₹{monthIn.toLocaleString('en-IN')}</p>
                  <p><strong>This Month Spent:</strong> ₹{monthOut.toLocaleString('en-IN')}</p>
                  <p><strong>Net Savings:</strong> ₹{savings.toLocaleString('en-IN')}</p>
                </div>

                <div className="export-section" style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button className="refresh-btn" onClick={() => exportApi.excel()}>
                    <FiDownload size={14} /> Export Excel
                  </button>
                  <button className="refresh-btn" onClick={() => exportApi.pdf()}>
                    <FiDownload size={14} /> Export PDF
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
