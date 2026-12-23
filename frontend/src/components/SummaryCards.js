export const money = (n) => `Rs ${Number(n).toLocaleString('en-PK', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

// Sum in paisa so decimals don't drift
const total = (items, type) =>
  items.filter((i) => i.type === type).reduce((sum, i) => sum + Math.round(i.amount * 100), 0);

export default function SummaryCards({ expenses }) {
  const income = total(expenses, 'Income');
  const spent = total(expenses, 'Expense');
  const cards = [
    ['Total Income', income, 'text-emerald-600'],
    ['Total Expense', spent, 'text-rose-600'],
    ['Balance', income - spent, income >= spent ? 'text-indigo-700' : 'text-rose-600'],
  ];
  return (
    <section className="grid gap-3 sm:grid-cols-3">
      {cards.map(([label, value, color]) => (
        <div key={label} className="card">
          <p className="text-sm text-slate-500">{label}</p>
          <p className={`text-2xl font-bold ${color}`}>{money(value / 100)}</p>
        </div>
      ))}
    </section>
  );
}
