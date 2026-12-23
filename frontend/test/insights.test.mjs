import test from 'node:test';
import assert from 'node:assert';
import { total, spentBy, change, previousMonth, categoriesOf, weekday } from '../src/lib/insights.js';

const x = (date, amount, type = 'Expense', category = 'Food') => ({ date, amount, type, category });
const data = [x('2026-11-30', 100), x('2026-12-01', 0.1), x('2026-12-01', 0.2), x('2026-12-05', 149.7, 'Expense', 'Gym'), x('2026-12-06', 999, 'Income')];

test('totals, trends and groups', () => {
  assert.strictEqual(total(data, 'Expense'), 250);
  assert.strictEqual(previousMonth('2026-01'), '2025-12');
  assert.strictEqual(change(data, '2026-12'), 50);
  assert.strictEqual(change(data, '2026-11'), null);
  assert.deepStrictEqual(spentBy(data, (i) => i.date)[0], ['2026-12-05', 149.7]);
  assert.deepStrictEqual(categoriesOf(data), ['Food', 'Travel', 'Bills', 'Other', 'Gym']);
  assert.strictEqual(weekday('2026-12-23'), 'Wednesday');
});
