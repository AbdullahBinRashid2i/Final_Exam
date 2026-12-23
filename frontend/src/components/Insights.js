'use client';
import { useState } from 'react';
import { money } from './SummaryCards';
import { total, spentBy, inPeriod, change, weekday, monthName, previousMonth } from '@/lib/insights';

function Trend({ value }) {
  if (value === null) return <span className="text-slate-400">—</span>;
  if (value === 0) return <span className="text-slate-500">same</span>;
  return (
    <span className={value > 0 ? 'text-red-600' : 'text-emerald-600'}>
      {value > 0 ? '▲' : '▼'} {Math.abs(value)}%
    </span>
  );
}

function Breakdown({ title, rows }) {
  const sum = rows.reduce((s, [, v]) => s + v, 0);
  return (
    <section className="card">
      <h3 className="mb-5 font-semibold">{title}</h3>
      {!rows.length && <p className="label">Nothing yet.</p>}
      {rows.map(([name, value]) => (
        <div key={name} className="mb-5 last:mb-0">
          <p className="mb-2 flex justify-between gap-3">
            <span className="min-w-0 truncate">{name}</span>
            <span className="shrink-0 font-semibold">{money(value)}</span>
          </p>
          <div className="h-2 rounded-full bg-slate-100" title={`${Math.round((value / sum) * 100)}%`}>
            <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${(value / sum) * 100}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Insights({ expenses }) {
  const months = [...new Set(expenses.map((x) => x.date.slice(0, 7)))].sort().reverse();
  const [picked, setPicked] = useState('');
  if (!months.length) return <p className="card label">Add an entry to see insights.</p>;
  const month = months.includes(picked) ? picked : months[0];

  const items = inPeriod(expenses, month);
  const [topDay] = spentBy(items, (x) => x.date);
  const year = month.slice(0, 4);
  const yearItems = inPeriod(expenses, year);
  const saved = Math.round((total(yearItems, 'Income') - total(yearItems, 'Expense')) * 100) / 100;
  const [topWeekday] = spentBy(yearItems, (x) => weekday(x.date));
  const fact = (label, value, note) => (
    <section className="card">
      <p className="label">{label}</p>
      <p className="mt-1 text-2xl font-bold break-words">{value}</p>
      <p className="label mt-1">{note}</p>
    </section>
  );

  return (
    <div className="space-y-4 lg:space-y-6">
      <select className="input lg:!w-64" aria-label="Month" value={month} onChange={(e) => setPicked(e.target.value)}>
        {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
      </select>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        {fact('Spent', money(total(items, 'Expense')),
          <><Trend value={change(expenses, month)} /> vs {monthName(previousMonth(month)).split(' ')[0]}</>)}
        {fact('Top day', topDay ? `${weekday(topDay[0])} ${Number(topDay[0].slice(8))}` : '—',
          topDay && `${money(topDay[1])}${topWeekday ? `, mostly on ${topWeekday[0]}s` : ''}`)}
        {fact(`Saved in ${year}`, <span className={saved < 0 ? 'text-red-600' : 'text-emerald-600'}>{money(saved)}</span>,
          total(yearItems, 'Income') > 0 && `${Math.round((saved / total(yearItems, 'Income')) * 100)}% of income`)}
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Breakdown title="Categories" rows={spentBy(items, (x) => x.category)} />
        <Breakdown title="People" rows={spentBy(items, (x) => x.person)} />
      </div>

      <section className="card">
        <h3 className="mb-4 font-semibold">{year}</h3>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr><th className="pb-3 font-medium">Month</th><th className="pb-3 font-medium">Spent</th><th className="pb-3 font-medium">Change</th><th className="pb-3 font-medium">Saved</th></tr>
          </thead>
          <tbody>
            {months.filter((m) => m.startsWith(year)).map((m) => {
              const rows = inPeriod(expenses, m);
              const out = total(rows, 'Expense');
              return (
                <tr key={m} className="border-t border-slate-100">
                  <td className="py-3">{monthName(m).slice(0, 3)}</td>
                  <td>{money(out)}</td>
                  <td><Trend value={change(expenses, m)} /></td>
                  <td>{money(Math.round((total(rows, 'Income') - out) * 100) / 100)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
