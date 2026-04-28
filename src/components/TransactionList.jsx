import { useState } from 'react'
import {
  FaArrowUp, FaArrowDown, FaTrash,
  FaWallet, FaUniversity, FaMobileAlt,
  FaHamburger, FaCar, FaShoppingBag, FaBolt, FaHeartbeat, FaFilm,
  FaBook, FaBox, FaBriefcase, FaLaptop, FaGift, FaUndo, FaChartLine
} from 'react-icons/fa'
import { FiCalendar, FiLoader } from 'react-icons/fi'

const CAT_ICONS = {
  food: FaHamburger, transport: FaCar, shopping: FaShoppingBag, bills: FaBolt,
  health: FaHeartbeat, entertainment: FaFilm, education: FaBook, other: FaBox,
  salary: FaBriefcase, freelance: FaLaptop, gift: FaGift, refund: FaUndo, investment: FaChartLine,
}
const ACC_ICONS = { cash: FaWallet, bank: FaUniversity, upi: FaMobileAlt }
const CAT_COLORS = {
  food: '#f97316', transport: '#3b82f6', shopping: '#ec4899', bills: '#eab308',
  health: '#10b981', entertainment: '#8b5cf6', education: '#06b6d4', other: '#6b7280',
  salary: '#10b981', freelance: '#6366f1', gift: '#f43f5e', refund: '#14b8a6', investment: '#f59e0b',
}

function groupByDate(txns) {
  return txns.reduce((g, t) => {
    const key = t.date?.split('T')[0] || t.date
    ;(g[key] = g[key] || []).push(t)
    return g
  }, {})
}

function fmtDate(d) {
  const today = new Date().toISOString().split('T')[0]
  const yest  = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  if (d === today) return 'Today'
  if (d === yest)  return 'Yesterday'
  return new Date(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })
}

export default function TransactionList({ transactions, onDelete }) {
  const [deletingId, setDeletingId] = useState(null)

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  if (!transactions.length)
    return (
      <div className="empty-state">
        <div className="empty-illustration"><FaWallet size={40} opacity={0.15}/></div>
        <p className="empty-title">No transactions yet</p>
        <p className="empty-sub">Add your first expense or income above</p>
      </div>
    )

  const grouped = groupByDate(transactions)

  return (
    <div className="txn-list">
      {Object.entries(grouped).map(([date, txns]) => {
        const dayIn  = txns.filter(t => t.type === 'credit').reduce((s,t) => s + parseFloat(t.amount), 0)
        const dayOut = txns.filter(t => t.type === 'debit').reduce((s,t)  => s + parseFloat(t.amount), 0)
        const dayNet = dayIn - dayOut

        return (
          <div key={date} className="date-group">
            <div className="date-header">
              <div className="date-header-left">
                <div className="date-icon"><FiCalendar size={12}/></div>
                <span className="date-text">{fmtDate(date)}</span>
              </div>
              <div className="date-chips">
                {dayIn  > 0 && <span className="chip credit"><FaArrowDown size={8}/> ₹{dayIn.toLocaleString('en-IN')}</span>}
                {dayOut > 0 && <span className="chip debit"><FaArrowUp size={8}/> ₹{dayOut.toLocaleString('en-IN')}</span>}
                <span className={`chip net ${dayNet >= 0 ? 'pos' : 'neg'}`}>
                  {dayNet >= 0 ? '+' : '−'}₹{Math.abs(dayNet).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {txns.map((txn) => {
              const CatIcon  = CAT_ICONS[txn.category] || FaBox
              const AccIcon  = ACC_ICONS[txn.account]  || FaWallet
              const color    = CAT_COLORS[txn.category] || '#6b7280'
              const isDebit  = txn.type === 'debit'
              const isDeleting = deletingId === txn.id
              const amount   = parseFloat(txn.amount)

              return (
                <div key={txn.id} className={`txn-row ${txn.type} ${isDeleting ? 'deleting' : ''}`}>
                  <div className="txn-accent-bar" style={{
                    background: isDebit
                      ? 'linear-gradient(180deg,#ef4444,#dc2626)'
                      : 'linear-gradient(180deg,#10b981,#059669)'
                  }}/>

                  <div className="txn-cat-icon" style={{ background: color+'18', color, boxShadow: `0 4px 12px ${color}25` }}>
                    <CatIcon size={18}/>
                  </div>

                  <div className="txn-body">
                    <div className="txn-top-row">
                      <span className="txn-title">{txn.title}</span>
                      <div className="txn-badges">
                        {txn.item && (
                          <span className="item-badge" style={{ background: color+'15', color, borderColor: color+'35' }}>
                            {txn.item}
                          </span>
                        )}
                        <span className={`type-badge ${txn.type}`}>
                          {isDebit ? <FaArrowUp size={7}/> : <FaArrowDown size={7}/>}
                          {txn.type}
                        </span>
                      </div>
                    </div>
                    <div className="txn-meta-row">
                      <span className="meta-chip"><AccIcon size={9}/> {txn.account}</span>
                      <span className="meta-dot"/>
                      <span className="meta-chip" style={{ color }}><CatIcon size={9}/> {txn.category}</span>
                      {txn.note && <><span className="meta-dot"/><span className="meta-note">"{txn.note}"</span></>}
                    </div>
                  </div>

                  <div className="txn-right">
                    <span className={`txn-amount ${txn.type}`}>
                      {isDebit ? '−' : '+'}₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <button className="del-btn" onClick={() => handleDelete(txn.id)} disabled={isDeleting}>
                      {isDeleting ? <FiLoader size={11} className="spin"/> : <FaTrash size={11}/>}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
