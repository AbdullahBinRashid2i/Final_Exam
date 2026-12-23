'use client';
import { useState } from 'react';
import { money } from './SummaryCards';
import { total, spentBy, inPeriod, change, weekday, monthName, previousMonth } from '@/lib/insights';

function Trend({ value }) {
  if (value === null) return <span className="text-slate-400">—</span>;
  if (value === 0) return <span className="text-slate-500">no change</span>;
  return (
    <span className={value > 0 ? 'text-red-600' : 'text-emerald-600'}>
      {value > 0 ? '▲' : '▼'} {Math.abs(value)}%
    </span>
  );
}

function Breakdown({ title, rows }) {
  const sum = rows.reduce((s, [, v]) => s + v, 0);
  return (
    <div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      {!rows.length && <p className="text-sm text-slate-500">Nothing yet.</p>}
      {rows.map(([name, value]) => (
        <div key={name} className="mb-2">
          <p className="flex justify-between gap-2 text-sm">
            <span className="break-all">{name}</span>
            <span className="shrink-0 font-semibold">{money(value)} · {Math.round((value / sum) * 100)}%</span>
          </p>
          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${(value / sum) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Insights({ expenses }) {
  const months = [...new Set(expenses.map((x) => x.date.slice(0, 7)))].sort().reverse();
  const [picked, setPicked] = useState('');
  if (!months.length) return <p className="text-sm text-slate-500">Add a transaction to see monthly and yearly insights.</p>;
  const month = months.includes(picked) ? picked : months[0];

  const items = inPeriod(expenses, month);
  const spent = total(items, 'Expense');
  const [topDay] = spentBy(items, (x) => x.date);
  const year = month.slice(0, 4);
  const yearItems = inPeriod(expenses, year);
  const income = total(yearItems, 'Income');
  const yearSpent = total(yearItems, 'Expense');
  const saved = Math.round((income - yearSpent) * 100) / 100;
  const [topWeekday] = spentBy(yearItems, (x) => weekday(x.date));

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="space-y-4">
        <label className="block text-sm font-semibold">
          Month
          <select className="input mt-1" value={month} onChange={(e) => setPicked(e.target.value)}>
            {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
          </select>
        </label>
        <div className="soft">
          <p className="text-xs text-slate-500">Spent this month</p>
          <p className="text-2xl font-extrabold break-words">{money(spent)}</p>
          <p className="text-xs">
            <Trend value={change(expenses, month)} /> compared with {monthName(previousMonth(month))}
          </p>
        </div>
        <div className="soft">
          <p className="text-xs text-slate-500">Biggest spending day</p>
          <p className="font-bold">{topDay ? `${weekday(topDay[0])}, ${topDay[0]}` : 'No expenses'}</p>
          {topDay && <p className="text-sm">{money(topDay[1])}</p>}
        </div>
        {topWeekday && (
          <p className="text-sm text-slate-500">In {year} you spend the most on <b>{topWeekday[0]}s</b>.</p>
        )}
      </div>

      <div className="space-y-4">
        <Breakdown title="Where the money went" rows={spentBy(items, (x) => x.category)} />
        <Breakdown title="By person" rows={spentBy(items, (x) => x.person)} />
      </div>

      <div>
        <h3 className="mb-2 font-semibold">{year} savings</h3>
        <div className="soft mb-3">
          <p className={`text-2xl font-extrabold break-words ${saved < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{money(saved)}</p>
          <p className="text-xs text-slate-500">
            {money(income)} earned, {money(yearSpent)} spent
            {income > 0 && `, ${Math.round((saved / income) * 100)}% saved`}
          </p>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="text-slate-500">
            <tr><th className="py-1">Month</th><th>Spent</th><th>Change</th><th>Saved</th></tr>
          </thead>
          <tbody>
            {months.filter((m) => m.startsWith(year)).map((m) => {
              const rows = inPeriod(expenses, m);
              const out = total(rows, 'Expense');
              return (
                <tr key={m} className="border-t border-slate-100">
                  <td className="py-1">{monthName(m).split(' ')[0]}</td>
                  <td>{money(out)}</td>
                  <td><Trend value={change(expenses, m)} /></td>
                  <td>{money(Math.round((total(rows, 'Income') - out) * 100) / 100)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
