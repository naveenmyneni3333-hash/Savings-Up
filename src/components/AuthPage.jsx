import { useEffect, useState } from 'react'

export default function AuthPage({ view, onSwitch, onLogin, onSignup, message }) {
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' })
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const isSignup = view === 'signup'

  useEffect(() => {
    setForm({ name: '', email: '', password: '', confirm: '' })
    setFormError('')
  }, [view])

  const handleChange = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (isSignup) {
      if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
        setFormError('Please complete all fields before signing up.')
        return
      }
      if (form.password !== form.confirm) {
        setFormError('Passwords do not match.')
        return
      }
      setLoading(true)
      try {
        await onSignup({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      } catch (err) {
        setFormError(err.message)
      } finally {
        setLoading(false)
      }
      return
    }

    if (!form.email.trim() || !form.password.trim()) {
      setFormError('Enter both email and password to login.')
      return
    }
    setLoading(true)
    try {
      await onLogin({ email: form.email.trim(), password: form.password })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-switch">
          <button type="button" className={`auth-switch-btn ${view === 'login' ? 'active' : ''}`} onClick={() => onSwitch('login')}>Login</button>
          <button type="button" className={`auth-switch-btn ${view === 'signup' ? 'active' : ''}`} onClick={() => onSwitch('signup')}>Signup</button>
        </div>

        <div className="auth-header">
          <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p>{isSignup ? 'Sign up to save and manage your expenses securely.' : 'Login with your credentials to continue to the dashboard.'}</p>
        </div>

        {(message || formError) && <div className="auth-message">{formError || message}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <div className="form-group">
              <label htmlFor="auth-name">Full name</label>
              <input id="auth-name" className="form-input" type="text" value={form.name} onChange={handleChange('name')} placeholder="Enter your name" required />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="auth-email">Email address</label>
            <input id="auth-email" className="form-input" type="email" value={form.email} onChange={handleChange('email')} placeholder="name@example.com" required />
          </div>
          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input id="auth-password" className="form-input" type="password" value={form.password} onChange={handleChange('password')} placeholder="Enter password" required />
          </div>
          {isSignup && (
            <div className="form-group">
              <label htmlFor="auth-confirm">Confirm password</label>
              <input id="auth-confirm" className="form-input" type="password" value={form.confirm} onChange={handleChange('confirm')} placeholder="Repeat password" required />
            </div>
          )}
          <button type="submit" className="submit-btn credit" disabled={loading}>
            {loading ? 'Please wait…' : isSignup ? 'Create account' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          {isSignup ? (
            <p>Already have an account? <button type="button" className="auth-link" onClick={() => onSwitch('login')}>Login</button></p>
          ) : (
            <p>Don&apos;t have an account? <button type="button" className="auth-link" onClick={() => onSwitch('signup')}>Signup</button></p>
          )}
        </div>
      </div>
    </div>
  )
}
