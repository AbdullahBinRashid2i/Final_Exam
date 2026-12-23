export const money = (n) => `Rs ${Number(n).toLocaleString('en-PK', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

// Sum in paisa so decimals don't drift
export const total = (items, type) =>
  items.filter((i) => i.type === type).reduce((sum, i) => sum + Math.round(i.amount * 100), 0) / 100;

export default function SummaryCards({ expenses }) {
  const income = total(expenses, 'Income');
  const spent = total(expenses, 'Expense');
  const balance = Math.round((income - spent) * 100) / 100;
  return (
    <section>
      <p className="text-sm text-slate-500">Balance</p>
      <p className={`text-4xl font-extrabold break-words ${balance < 0 ? 'text-red-500' : ''}`}>{money(balance)}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[['Total Income', income, '↑', 'bg-emerald-100 text-emerald-600'],
          ['Total Expense', spent, '↓', 'bg-red-100 text-red-500']].map(([label, value, arrow, color]) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`dot ${color}`} aria-hidden="true">{arrow}</span>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-sm font-bold break-words">{money(value)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
