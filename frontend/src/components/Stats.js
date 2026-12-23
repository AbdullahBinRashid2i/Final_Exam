import { money } from './SummaryCards';
import { iconFor } from './FilterBar';
import { total, spentBy } from '@/lib/insights';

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
      label: day.toLocaleString('en', { month: 'short', timeZone: 'UTC' }),
      in: total(items, 'Income'),
      out: total(items, 'Expense'),
    };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.in, m.out]));
  const bar = (value, color) => <div className={`w-3 rounded-full lg:w-4 ${color}`} style={{ height: `${(value / max) * 100}%` }} />;
  const byCategory = spentBy(expenses, (x) => x.category);
  const spent = byCategory.reduce((s, [, v]) => s + v, 0);
  const top = byCategory.slice(0, 3);
  const rest = spent - top.reduce((s, [, v]) => s + v, 0);
  const colors = ['#059669', '#0ea5e9', '#f59e0b'];
  let end = 0;
  const slices = top.map(([, v], i) => `${colors[i]} ${end}% ${(end += (v / spent) * 100)}%`);
  if (rest > 0.001) slices.push(`#cbd5e1 ${end}% 100%`);

  return (
    <>
      <section className="card lg:col-span-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">6 months</h3>
          <p className="label">
            <span className="text-emerald-500">●</span> In <span className="ml-3 text-red-500">●</span> Out
          </p>
        </div>
        <div className="mt-6 flex h-48 justify-between">
          {months.map((m) => (
            <div key={m.label} className="flex flex-col items-center gap-2" title={`${m.label}: in ${money(m.in)}, out ${money(m.out)}`}>
              <div className="flex flex-1 items-end gap-1">
                {bar(m.in, 'bg-emerald-500')}
                {bar(m.out, 'bg-red-500')}
              </div>
              <span className="text-xs text-slate-500">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="mb-5 font-semibold">Top spends</h3>
        {!top.length && <p className="label">No expenses yet.</p>}
        {top.length > 0 && (
          <div aria-hidden="true" className="mx-auto mb-6 flex h-36 w-36 items-center justify-center rounded-full"
            style={{ background: `conic-gradient(${slices.join(', ')})` }}>
            <div className="h-24 w-24 rounded-full bg-white" />
          </div>
        )}
        <ul className="space-y-5">
          {top.map(([name, sum], i) => (
            <li key={name} className="flex items-center gap-4">
              <span className="dot bg-slate-50" aria-hidden="true">{iconFor(name)}</span>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colors[i] }} />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span className="font-semibold">{money(sum)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
