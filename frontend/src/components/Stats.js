import { money, total } from './SummaryCards';
import { CATEGORIES, ICONS } from './FilterBar';

// The six months ending at the newest record (or this month when there are none), oldest first.
function lastMonths(expenses) {
  const newest = expenses.reduce((max, x) => (x.date > max ? x.date : max), '') || new Date().toISOString();
  const [year, month] = newest.split('-').map(Number);
  return Array.from({ length: 6 }, (_, i) => new Date(Date.UTC(year, month - 6 + i, 1)));
}

export default function Stats({ expenses }) {
  const months = lastMonths(expenses).map((day) => {
    const items = expenses.filter((x) => x.date.startsWith(day.toISOString().slice(0, 7)));
    return {
      label: day.toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
      in: total(items, 'Income'),
      out: total(items, 'Expense'),
    };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.in, m.out]));
  const bar = (value, color) => <div className={`w-2 rounded-full ${color}`} style={{ height: `${(value / max) * 100}%` }} />;

  const spent = total(expenses, 'Expense');
  const income = total(expenses, 'Income');
  const used = income ? Math.round((spent / income) * 100) : null;
  const top = CATEGORIES.map((c) => [c, total(expenses.filter((x) => x.category === c), 'Expense')])
    .filter(([, sum]) => sum > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <>
      <div className="flex items-center gap-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(#10b981 ${Math.min(used ?? 0, 100)}%, #d1fae5 0)` }}>
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-lg font-bold">{used === null ? "–" : `${used}%`}</div>
        </div>
        <p className="text-sm text-slate-500">of your income has been spent</p>
      </div>

      <div>
        <h2 className="mb-2 font-semibold">Last 6 months</h2>
        <div className="flex h-44 items-stretch justify-between">
          {months.map((m) => (
            <div key={m.label} className="flex flex-col items-center gap-1"
              title={`${m.label}: in ${money(m.in)}, out ${money(m.out)}`}>
              <div className="flex flex-1 items-end gap-1">
                {bar(m.in, 'bg-emerald-500')}
                {bar(m.out, 'bg-red-500')}
              </div>
              <span className="text-xs text-slate-400">{m.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          <span className="text-emerald-500">●</span> Money in <span className="ml-2 text-red-500">●</span> Money out
        </p>
      </div>

      <div>
        <h2 className="mb-2 font-semibold">Top 3 spends</h2>
        {!top.length && <p className="soft text-sm text-slate-500">No expenses yet.</p>}
        <div className="grid grid-cols-3 gap-2">
          {top.map(([name, sum]) => (
            <div key={name} className="soft flex flex-col items-center !p-3 text-center">
              <span className="dot bg-white" aria-hidden="true">{ICONS[name]}</span>
              <p className="mt-1 text-xs text-slate-500">{name}</p>
              <p className="text-xs font-bold break-all">{money(sum)}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
