import { useState } from 'react'
import {
  FaPlus, FaArrowUp, FaArrowDown, FaChevronDown, FaChevronUp,
  FaHamburger, FaCar, FaShoppingBag, FaBolt, FaHeartbeat, FaFilm,
  FaBook, FaBox, FaBriefcase, FaLaptop, FaGift, FaUndo, FaChartLine,
  FaWallet, FaUniversity, FaMobileAlt, FaStickyNote, FaCalendarAlt,
  FaTag, FaRupeeSign
} from 'react-icons/fa'
import { FiLoader } from 'react-icons/fi'

export const CATEGORY_META = {
  food:          { label: 'Food',          Icon: FaHamburger,   color: '#f97316', bg: '#f9731612' },
  transport:     { label: 'Transport',     Icon: FaCar,         color: '#3b82f6', bg: '#3b82f612' },
  shopping:      { label: 'Shopping',      Icon: FaShoppingBag, color: '#ec4899', bg: '#ec489912' },
  bills:         { label: 'Bills',         Icon: FaBolt,        color: '#eab308', bg: '#eab30812' },
  health:        { label: 'Health',        Icon: FaHeartbeat,   color: '#10b981', bg: '#10b98112' },
  entertainment: { label: 'Entertainment', Icon: FaFilm,        color: '#8b5cf6', bg: '#8b5cf612' },
  education:     { label: 'Education',     Icon: FaBook,        color: '#06b6d4', bg: '#06b6d412' },
  other:         { label: 'Other',         Icon: FaBox,         color: '#6b7280', bg: '#6b728012' },
  salary:        { label: 'Salary',        Icon: FaBriefcase,   color: '#10b981', bg: '#10b98112' },
  freelance:     { label: 'Freelance',     Icon: FaLaptop,      color: '#6366f1', bg: '#6366f112' },
  gift:          { label: 'Gift',          Icon: FaGift,        color: '#f43f5e', bg: '#f43f5e12' },
  refund:        { label: 'Refund',        Icon: FaUndo,        color: '#14b8a6', bg: '#14b8a612' },
  investment:    { label: 'Investment',    Icon: FaChartLine,   color: '#f59e0b', bg: '#f59e0b12' },
}

const DEBIT_CATS  = ['food','transport','shopping','bills','health','entertainment','education','other']
const CREDIT_CATS = ['salary','freelance','gift','refund','investment','other']
const ACC_ICONS   = { cash: FaWallet, bank: FaUniversity, upi: FaMobileAlt }

const init = {
  type: 'debit', title: '', item: '', amount: '',
  category: 'food', account: '',
  date: new Date().toISOString().split('T')[0], note: '',
}

export default function TransactionForm({ accounts, onAdd }) {
  const [form, setForm]     = useState(init)
  const [open, setOpen]     = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast]   = useState(null)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const switchType = (type) =>
    setForm((f) => ({ ...f, type, category: type === 'debit' ? 'food' : 'salary' }))

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.amount) return

    // Use first account as default if none selected
    const account = form.account || (accounts[0]?.id || 'cash')

    setSaving(true)
    try {
      await onAdd({ ...form, account, amount: parseFloat(form.amount) })
      setForm({ ...init, type: form.type, account, date: form.date })
      showToast(`${form.type === 'debit' ? 'Expense' : 'Income'} saved successfully!`, true)
    } catch (err) {
      showToast(err.message || 'Failed to save. Check backend.', false)
    } finally {
      setSaving(false)
    }
  }

  const cats       = form.type === 'debit' ? DEBIT_CATS : CREDIT_CATS
  const activeMeta = CATEGORY_META[form.category] || CATEGORY_META.other
  const isDebit    = form.type === 'debit'
  const accent     = isDebit ? '#ef4444' : '#10b981'

  // Default account to first available
  const accountValue = form.account || (accounts[0]?.id || 'cash')

  return (
    <div className="form-card" style={{ '--accent': accent }}>
      {/* Toast */}
      {toast && (
        <div className={`form-toast ${toast.ok ? 'toast-ok' : 'toast-err'}`}>
          {toast.ok ? '✓' : '✕'} {toast.msg}
        </div>
      )}

      {/* Collapsible Header */}
      <button type="button" className="form-header" onClick={() => setOpen(o => !o)}>
        <div className="form-header-left">
          <div className="form-header-icon" style={{ background: accent + '20', color: accent }}>
            {isDebit ? <FaArrowUp size={14}/> : <FaArrowDown size={14}/>}
          </div>
          <div>
            <p className="form-header-title">{isDebit ? 'Add Expense' : 'Add Income'}</p>
            <p className="form-header-sub">Saved to Neon PostgreSQL</p>
          </div>
        </div>
        <div className="form-header-right">
          {form.amount && (
            <span className="form-amount-preview" style={{ color: accent }}>
              ₹{parseFloat(form.amount || 0).toLocaleString('en-IN')}
            </span>
          )}
          {open ? <FaChevronUp size={13} className="chevron"/> : <FaChevronDown size={13} className="chevron"/>}
        </div>
      </button>

      {open && (
        <div className="form-body">
          {/* Type Toggle */}
          <div className="type-toggle">
            <button type="button"
              className={`toggle-btn ${isDebit ? 'active debit' : ''}`}
              onClick={() => switchType('debit')}>
              <FaArrowUp size={13}/> Debit / Expense
            </button>
            <button type="button"
              className={`toggle-btn ${!isDebit ? 'active credit' : ''}`}
              onClick={() => switchType('credit')}>
              <FaArrowDown size={13}/> Credit / Income
            </button>
          </div>

          {/* Category Grid */}
          <div className="cat-section">
            <p className="section-micro-label">Select Category</p>
            <div className="cat-grid">
              {cats.map((c) => {
                const { label, Icon, color, bg } = CATEGORY_META[c]
                const active = form.category === c
                return (
                  <button key={c} type="button" className={`cat-tile ${active ? 'active' : ''}`}
                    style={{
                      background: active ? color : bg,
                      borderColor: active ? color : color + '30',
                      boxShadow: active ? `0 6px 20px ${color}40` : 'none',
                    }}
                    onClick={() => set('category', c)}>
                    <Icon size={active ? 20 : 18} color={active ? '#fff' : color}/>
                    <span style={{ color: active ? '#fff' : color }}>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Inputs */}
          <form onSubmit={handleSubmit}>
            <div className="inputs-grid">

              <div className="input-wrap">
                <div className="input-icon" style={{ color: activeMeta.color }}><FaTag size={13}/></div>
                <input className="fancy-input" placeholder=" " id="inp-title"
                  value={form.title} onChange={(e) => set('title', e.target.value)} required/>
                <label className="fancy-label" htmlFor="inp-title">Title *</label>
                <div className="input-border" style={{ '--c': activeMeta.color }}/>
              </div>

              <div className="input-wrap">
                <div className="input-icon" style={{ color: '#7a9cc0' }}><FaBox size={13}/></div>
                <input className="fancy-input" placeholder=" " id="inp-item"
                  value={form.item} onChange={(e) => set('item', e.target.value)}/>
                <label className="fancy-label" htmlFor="inp-item">Item / Description</label>
                <div className="input-border"/>
              </div>

              <div className="input-wrap amount-wrap">
                <div className="rupee-prefix" style={{ color: accent }}><FaRupeeSign size={14}/></div>
                <input className="fancy-input amount-inp" placeholder=" " id="inp-amount"
                  type="number" min="0" step="0.01"
                  value={form.amount} onChange={(e) => set('amount', e.target.value)}
                  style={{ color: accent }} required/>
                <label className="fancy-label amount-lbl" htmlFor="inp-amount">Amount *</label>
                <div className="input-border" style={{ '--c': accent }}/>
              </div>

              <div className="input-wrap select-wrap">
                <div className="input-icon" style={{ color: '#7a9cc0' }}>
                  {(() => { const I = ACC_ICONS[accountValue] || FaWallet; return <I size={13}/> })()}
                </div>
                <select className="fancy-input fancy-select" id="inp-account"
                  value={accountValue} onChange={(e) => set('account', e.target.value)}>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
                <label className="fancy-label always-up" htmlFor="inp-account">Account</label>
                <div className="input-border"/>
              </div>

              <div className="input-wrap">
                <div className="input-icon" style={{ color: '#7a9cc0' }}><FaCalendarAlt size={13}/></div>
                <input className="fancy-input" placeholder=" " id="inp-date"
                  type="date" value={form.date} onChange={(e) => set('date', e.target.value)}/>
                <label className="fancy-label always-up" htmlFor="inp-date">Date</label>
                <div className="input-border"/>
              </div>

              <div className="input-wrap full-span">
                <div className="input-icon" style={{ color: '#7a9cc0' }}><FaStickyNote size={13}/></div>
                <input className="fancy-input" placeholder=" " id="inp-note"
                  value={form.note} onChange={(e) => set('note', e.target.value)}/>
                <label className="fancy-label" htmlFor="inp-note">Note (optional)</label>
                <div className="input-border"/>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={saving}
              style={{ '--accent': accent, opacity: saving ? 0.75 : 1 }}>
              {saving
                ? <><FiLoader size={14} className="spin"/> Saving…</>
                : <><FaPlus size={14}/> Add {isDebit ? 'Expense' : 'Income'}
                    {form.amount && <span className="submit-amount">· ₹{parseFloat(form.amount).toLocaleString('en-IN')}</span>}
                  </>
              }
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
