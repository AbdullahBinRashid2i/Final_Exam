const test = require('node:test');
const assert = require('node:assert');
const validate = require('../src/controllers/validate');

const ok = { title: ' Rent ', amount: '100', category: 'Bills', date: '2026-12-01', type: 'Expense' };

test('accepts and cleans a valid record', () => {
  assert.deepStrictEqual(validate(ok).data, { ...ok, title: 'Rent', amount: 100 });
});

test('rejects bad input', () => {
  const bad = [
    { title: '  ' }, { amount: 0 }, { amount: -5 }, { amount: 'abc' }, { amount: 0.001 }, { amount: 1e10 },
    { amount: true }, { category: 'Fun' }, { date: '2026-02-30' }, { date: '01-12-2026' }, { type: 'x' },
  ];
  for (const b of bad) assert.ok(validate({ ...ok, ...b }).error, JSON.stringify(b));
  assert.ok(validate(undefined).error);
});
