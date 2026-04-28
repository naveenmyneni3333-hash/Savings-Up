import { useState, useEffect, useCallback } from 'react'
import { txnApi } from '../api/api'

export default function useTransactions() {
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary]           = useState(null)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState(null)

  const thisMonth = new Date().toISOString().slice(0, 7)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [txns, sum] = await Promise.all([
        txnApi.getAll(),
        txnApi.getSummary(thisMonth),
      ])
      setTransactions(txns)
      setSummary(sum)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const addTransaction = async (body) => {
    const created = await txnApi.create(body)
    setTransactions((prev) => [created, ...prev])
    // refresh summary
    txnApi.getSummary(thisMonth).then(setSummary).catch(() => {})
    return created
  }

  const deleteTransaction = async (id) => {
    await txnApi.remove(id)
    setTransactions((prev) => prev.filter((t) => t.id !== id))
    txnApi.getSummary(thisMonth).then(setSummary).catch(() => {})
  }

  return { transactions, summary, loading, error, addTransaction, deleteTransaction, refetch: fetchAll }
}
