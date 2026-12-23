import { money } from './SummaryCards';

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (!expenses.length) {
    return <p className="card text-center text-slate-500">No transactions found. Add one or change your search.</p>;
  }
  return (
    <ul className="space-y-2">
      {expenses.map((x) => (
        <li key={x.id} className="card flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold break-words">{x.title}</p>
            <p className="text-sm text-slate-500">{x.category} · {x.date} · {x.type}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className={`font-bold ${x.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
              {x.type === 'Income' ? '+' : '-'} {money(x.amount)}
            </span>
            <button className="btn border border-slate-300" onClick={() => onEdit(x)}>Edit</button>
            <button className="btn border border-rose-300 text-rose-700"
              onClick={() => window.confirm(`Delete "${x.title}"?`) && onDelete(x.id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
