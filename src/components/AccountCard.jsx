import { FaWallet, FaUniversity, FaMobileAlt, FaArrowUp, FaArrowDown } from 'react-icons/fa'

const ICONS = { cash: FaWallet, bank: FaUniversity, upi: FaMobileAlt }
const R = 18, C = 2 * Math.PI * R

export default function AccountCard({ account, balance, transactions }) {
  const Icon    = ICONS[account.id] || FaWallet
  const txns    = transactions.filter(t => t.account === account.id)
  const totalIn = txns.filter(t => t.type === 'credit').reduce((s,t) => s+t.amount, 0)
  const totalOut= txns.filter(t => t.type === 'debit').reduce((s,t)  => s+t.amount, 0)
  const pct     = totalIn > 0 ? Math.min(100, (totalOut / totalIn) * 100) : 0
  const dash    = C - (pct / 100) * C

  return (
    <div className="acc-card" style={{ '--acc': account.color }}>
      <div className="acc-left">
        <div className="acc-ring-wrap">
          <svg width="44" height="44" viewBox="0 0 44 44">
            <circle cx="22" cy="22" r={R} fill="none" stroke={account.color + '20'} strokeWidth="3.5"/>
            <circle cx="22" cy="22" r={R} fill="none" stroke={account.color} strokeWidth="3.5"
              strokeDasharray={C} strokeDashoffset={dash}
              strokeLinecap="round" transform="rotate(-90 22 22)"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}/>
          </svg>
          <div className="acc-ring-icon" style={{ color: account.color }}>
            <Icon size={14}/>
          </div>
        </div>
        <div className="acc-info">
          <p className="acc-name">{account.label}</p>
          <p className={`acc-bal ${balance >= 0 ? 'pos' : 'neg'}`}>
            ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>
      <div className="acc-right">
        <span className="acc-stat in"><FaArrowDown size={8}/> ₹{totalIn.toLocaleString('en-IN')}</span>
        <span className="acc-stat out"><FaArrowUp size={8}/> ₹{totalOut.toLocaleString('en-IN')}</span>
      </div>
    </div>
  )
}
