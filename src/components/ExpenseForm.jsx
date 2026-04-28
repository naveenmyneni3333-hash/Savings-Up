import { useState } from 'react'

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Other']

export default function ExpenseForm({ onAdd }) {
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: new Date().toISOString().split('T')[0] })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title || !form.amount) return
    onAdd({ ...form, amount: parseFloat(form.amount) })
    setForm({ title: '', amount: '', category: 'Food', date: new Date().toISOString().split('T')[0] })
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
      <input type="number" placeholder="Amount (₹)" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
      <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
      <button type="submit">Add Expense</button>
    </form>
  )
}
