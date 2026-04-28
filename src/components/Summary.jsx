export default function Summary({ expenses }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)
  const today = new Date().toISOString().split('T')[0]
  const todayTotal = expenses.filter((e) => e.date === today).reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="summary">
      <div className="summary-card">
        <span>Today</span>
        <strong>₹{todayTotal.toFixed(2)}</strong>
      </div>
      <div className="summary-card">
        <span>Total</span>
        <strong>₹{total.toFixed(2)}</strong>
      </div>
    </div>
  )
}
