import { useState, useEffect } from 'react'
import { accountApi } from '../api/api'

const FALLBACK = [
  { id: 'cash', name: 'Cash', color: '#10b981' },
  { id: 'bank', name: 'Bank', color: '#6366f1' },
  { id: 'upi',  name: 'UPI',  color: '#f59e0b' },
]

// Normalise backend row → { id, label, color }
function normalise(acc) {
  return {
    id:    String(acc.id),
    label: acc.name || acc.label,
    color: acc.color || '#6366f1',
  }
}

export default function useAccounts() {
  const [accounts, setAccounts] = useState(FALLBACK.map(normalise))
  const [loading, setLoading]   = useState(false)

  useEffect(() => {
    setLoading(true)
    accountApi.getAll()
      .then((rows) => setAccounts(rows.map(normalise)))
      .catch(() => setAccounts(FALLBACK.map(normalise)))
      .finally(() => setLoading(false))
  }, [])

  return { accounts, loading }
}
