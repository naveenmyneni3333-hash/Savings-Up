const BASE = import.meta.env.PROD
  ? 'https://save-be.vercel.app'
  : (import.meta.env.VITE_API_URL || 'http://localhost:3001')

function getToken() {
  return localStorage.getItem('token')
}

async function request(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })
  const json = await res.json()
  if (!res.ok || !json.success) throw new Error(json.message || 'Request failed')
  return json.data
}

// ── Auth ───────────────────────────────────────────────────────
export const authApi = {
  signup: (body) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login:  (body) => request('/api/auth/login',  { method: 'POST', body: JSON.stringify(body) }),
}

// ── Profile ────────────────────────────────────────────────────
export const profileApi = {
  get:    ()     => request('/api/profile'),
  update: (body) => request('/api/profile', { method: 'PUT', body: JSON.stringify(body) }),
}

// ── Transactions ───────────────────────────────────────────────
export const txnApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/api/transactions${q ? '?' + q : ''}`)
  },
  getSummary: (month) => request(`/api/transactions/summary${month ? '?month=' + month : ''}`),
  create:  (body)      => request('/api/transactions', { method: 'POST', body: JSON.stringify(body) }),
  update:  (id, body)  => request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove:  (id)        => request(`/api/transactions/${id}`, { method: 'DELETE' }),
}

// ── Accounts ───────────────────────────────────────────────────
export const accountApi = {
  getAll: ()     => request('/api/accounts'),
  create: (body) => request('/api/accounts', { method: 'POST', body: JSON.stringify(body) }),
  remove: (id)   => request(`/api/accounts/${id}`, { method: 'DELETE' }),
}

// ── Export (direct window download) ───────────────────────────
export const exportApi = {
  excel: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    const url = `${BASE}/api/export/excel${q ? '?' + q : ''}`
    const a = document.createElement('a')
    a.href = url
    a.setAttribute('download', 'transactions.xlsx')
    // attach token via header not possible for direct download — use query param workaround
    fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => r.blob())
      .then(blob => { a.href = URL.createObjectURL(blob); a.click() })
  },
  pdf: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    const url = `${BASE}/api/export/pdf${q ? '?' + q : ''}`
    fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => r.blob())
      .then(blob => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = 'transactions.pdf'
        a.click()
      })
  },
}
