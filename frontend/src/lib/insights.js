export const DEFAULT_CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];

// Sum in paisa so decimals don't drift
const add = (a, b) => (Math.round(a * 100) + Math.round(b * 100)) / 100;
export const total = (items, type) => items.filter((i) => i.type === type).reduce((sum, i) => add(sum, i.amount), 0);

const unique = (values) => [...new Set(values.filter(Boolean))];
export const categoriesOf = (expenses) => unique([...DEFAULT_CATEGORIES, ...expenses.map((x) => x.category)]);
export const peopleOf = (expenses) => unique(expenses.map((x) => x.person)).sort();

// Money spent per group, biggest first: [[name, sum], ...]
export function spentBy(expenses, key) {
  const groups = {};
  for (const x of expenses) {
    const name = key(x);
    if (x.type === 'Expense' && name) groups[name] = add(groups[name] ?? 0, x.amount);
  }
  return Object.entries(groups).sort((a, b) => b[1] - a[1]);
}

export const inPeriod = (expenses, prefix) => expenses.filter((x) => x.date.startsWith(prefix)); // '2026' or '2026-12'

export function previousMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

// Percent change in spending from the month before, or null when nothing was spent then.
export function change(expenses, month) {
  const before = total(inPeriod(expenses, previousMonth(month)), 'Expense');
  return before ? Math.round(((total(inPeriod(expenses, month), 'Expense') - before) / before) * 100) : null;
}

export const weekday = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en', { weekday: 'long', timeZone: 'UTC' });
export const monthName = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
