import { useState } from 'react'
import { FaLock, FaFingerprint, FaShieldAlt } from 'react-icons/fa'
import { FaDeleteLeft } from 'react-icons/fa6'

const MPIN = '1705'
const KEYS = ['1','2','3','4','5','6','7','8','9','','0','⌫']

export default function MpinLock({ onUnlock, profileImg }) {
  const [pin, setPin]         = useState('')
  const [shake, setShake]     = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState(false)

  const press = (key) => {
    if (success) return
    if (key === '⌫') { setPin(p => p.slice(0,-1)); setError(''); return }
    if (key === '') return
    const next = pin + key
    if (next.length > 4) return
    setPin(next)
    if (next.length === 4) {
      if (next === MPIN) {
        setSuccess(true)
        setTimeout(onUnlock, 600)
      } else {
        setShake(true)
        setError('Incorrect MPIN. Please try again.')
        setTimeout(() => { setShake(false); setPin('') }, 700)
      }
    }
  }

  return (
    <div className="lock-screen">
      {/* Mesh BG */}
      <div className="lock-bg-mesh" />
      <div className="lock-blob b1" />
      <div className="lock-blob b2" />
      <div className="lock-blob b3" />

      <div className={`lock-card ${success ? 'success-scale' : ''}`}>
        {/* Brand */}
        <div className="lock-brand">
          <FaShieldAlt size={13}/>
          <span>Save Up · Secured</span>
        </div>

        {/* Avatar */}
        {profileImg && (
          <div className="lock-avatar-wrap">
            <img src={profileImg} alt="avatar" className="lock-avatar"/>
            <div className={`lock-avatar-ring ${success ? 'ring-success' : ''}`}/>
          </div>
        )}

        {/* Icon */}
        <div className={`lock-icon ${success ? 'icon-success' : ''}`}>
          {success ? <FaFingerprint size={24}/> : <FaLock size={22}/>}
        </div>

        <h2 className="lock-name">{success ? 'Welcome back!' : 'Naveen'}</h2>
        <p className="lock-sub">{success ? 'Unlocking your finances…' : 'Enter your 4-digit MPIN to continue'}</p>

        {/* Dots */}
        <div className={`pin-dots ${shake ? 'shake' : ''}`}>
          {[0,1,2,3].map(i => (
            <div key={i} className={`pin-dot ${pin.length > i ? (success ? 'dot-success' : 'dot-filled') : ''}`}/>
          ))}
        </div>

        {error && <p className="pin-error">{error}</p>}
        {!error && <p className="pin-error" style={{opacity:0}}>_</p>}

        {/* Keypad */}
        <div className="keypad">
          {KEYS.map((k, i) => (
            <button key={i}
              className={`key-btn ${k===''?'key-empty':''} ${k==='⌫'?'key-del':''}`}
              onClick={() => press(k)}
              disabled={k === '' || success}>
              {k === '⌫' ? <FaDeleteLeft size={17}/> : k}
            </button>
          ))}
        </div>

        <p className="lock-footer">Protected by MPIN authentication</p>
      </div>
    </div>
  )
}
