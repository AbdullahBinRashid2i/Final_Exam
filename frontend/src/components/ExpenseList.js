import { money } from './SummaryCards';
import { iconFor } from './FilterBar';

const shortDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (!expenses.length) return <p className="label py-6 text-center">No transactions found.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {expenses.map((x) => (
        <li key={x.id} className="flex flex-wrap items-center gap-x-4 py-4 first:pt-0 last:pb-0">
          <span className="dot bg-slate-50" aria-hidden="true">{iconFor(x.category)}</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium break-words">{x.title}</p>
            <p className="label">{[x.category, shortDate(x.date), x.person].filter(Boolean).join(' · ')}</p>
          </div>
          <p className={`font-semibold ${x.type === 'Income' ? 'text-emerald-600' : ''}`}>
            {x.type === 'Income' ? '+' : '-'} {money(x.amount)}
          </p>
          <div className="flex w-full justify-end lg:w-auto">
            <button className="icon-btn" aria-label="Edit" title="Edit" onClick={() => onEdit(x)}>✎</button>
            <button className="icon-btn" aria-label="Delete" title="Delete"
              onClick={() => window.confirm(`Delete "${x.title}"?`) && onDelete(x.id)}>🗑</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
