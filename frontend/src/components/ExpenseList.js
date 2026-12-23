import { money } from './SummaryCards';
import { iconFor } from './FilterBar';

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (!expenses.length) {
    return <p className="soft text-center text-sm text-slate-500">No transactions found. Add one or change your search.</p>;
  }
  return (
    <ul className="space-y-4">
      {expenses.map((x) => (
        <li key={x.id} className="flex items-start gap-3">
          <span className={`dot ${x.type === 'Income' ? 'bg-emerald-100' : 'bg-orange-50'}`} aria-hidden="true">
            {iconFor(x.category)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold break-words">{x.title}</p>
            <p className="text-xs text-slate-500">{x.category} · {x.date} · {x.type}{x.person && ` · ${x.person}`}</p>
          </div>
          <div className="text-right">
            <p className={`text-sm font-bold ${x.type === 'Income' ? 'text-emerald-600' : ''}`}>
              {x.type === 'Income' ? '+' : '-'} {money(x.amount)}
            </p>
            <div className="mt-1 flex justify-end gap-1">
              <button className="btn bg-slate-100" onClick={() => onEdit(x)}>Edit</button>
              <button className="btn bg-red-50 text-red-600"
                onClick={() => window.confirm(`Delete "${x.title}"?`) && onDelete(x.id)}>Delete</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
