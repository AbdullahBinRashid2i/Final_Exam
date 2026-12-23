import { total } from '@/lib/insights';

export const money = (n) => `Rs ${Number(n).toLocaleString('en-PK', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export default function SummaryCards({ expenses }) {
  const income = total(expenses, 'Income');
  const spent = total(expenses, 'Expense');
  const balance = Math.round((income - spent) * 100) / 100;
  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
      <div className="card col-span-2 !bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-900 text-white !shadow-xl shadow-emerald-900/20 lg:col-span-1">
        <p className="text-sm text-emerald-100">Balance</p>
        <p className="mt-1 text-4xl font-bold break-words">{money(balance)}</p>
      </div>
      {[['Income', income, 'text-emerald-600'], ['Expense', spent, 'text-red-600']].map(([label, value, color]) => (
        <div key={label} className="card max-lg:!p-4">
          <p className="label">{label}</p>
          <p className={`mt-1 text-lg font-bold break-words lg:text-3xl ${color}`}>{money(value)}</p>
        </div>
      ))}
    </section>
  );
}
