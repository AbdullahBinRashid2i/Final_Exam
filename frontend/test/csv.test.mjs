import test from 'node:test';
import assert from 'node:assert';
import { parseCsv } from '../src/lib/csv.js';

const head = 'title,amount,category,date,type,person';

test('reads quotes, Excel line endings and letter case', () => {
  const [row] = parseCsv(`\uFEFF${head}\r\n"Rent, ""flat""","25,000",bills,2026-12-02,expense,Ali\r\n\r\n`);
  assert.deepStrictEqual(row, { title: 'Rent, "flat"', amount: '25000', category: 'Bills', date: '2026-12-02', type: 'Expense', person: 'Ali' });
});

test('converts Excel dates only when the order is certain', () => {
  const dates = (a, b) => parseCsv(`${head}\nx,1,Food,${a},Expense\ny,1,Food,${b},Expense`).map((r) => r.date);
  assert.deepStrictEqual(dates('12/23/2026', '1/2/2026'), ['2026-12-23', '2026-01-02']);
  assert.deepStrictEqual(dates('23/12/2026', '1/2/2026'), ['2026-12-23', '2026-02-01']);
  assert.throws(() => dates('1/2/2026', '3/4/2026'), /day from month/);
});

test('rejects a wrong or empty file', () => {
  assert.throws(() => parseCsv('name,price\na,1'), /Missing column/);
  assert.throws(() => parseCsv(`${head}\n`), /no entries/);
});
