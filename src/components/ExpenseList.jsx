export default function ExpenseList({ expenses, onDelete }) {
  if (!expenses.length) return <p className="empty">No expenses yet. Add one above!</p>

  return (
    <ul className="expense-list">
      {expenses.map((e) => (
        <li key={e.id} className="expense-item">
          <div>
            <strong>{e.title}</strong>
            <span className="category">{e.category}</span>
            <small>{e.date}</small>
          </div>
          <div className="right">
            <span className="amount">₹{e.amount.toFixed(2)}</span>
            <button className="delete" onClick={() => onDelete(e.id)}>✕</button>
          </div>
        </li>
      ))}
    </ul>
  )
}
