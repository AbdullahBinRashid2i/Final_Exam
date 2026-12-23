// Splits CSV text into rows of cells. Handles quotes, commas inside quotes and Excel's line endings.
function cells(text) {
  const rows = [[]];
  let value = '';
  let quoted = false;
  const s = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (s[i + 1] === '"') value += s[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(value); value = ''; }
    else if (c === '\n') { rows.at(-1).push(value); value = ''; rows.push([]); }
    else value += c;
  }
  rows.at(-1).push(value);
  return rows;
}

// Excel rewrites dates as 12/23/2026 or 23/12/2026. The order is read from the whole file, never guessed.
function fixDates(records) {
  const slash = records.map((r) => r.date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/));
  if (!slash.some(Boolean)) return records;
  const dayFirst = slash.some((m) => m && m[1] > 12);
  const monthFirst = slash.some((m) => m && m[2] > 12);
  if (dayFirst === monthFirst) throw new Error('Cannot tell day from month. Write dates as 2026-12-23.');
  return records.map((r, i) => {
    if (!slash[i]) return r;
    const [, a, b, year] = slash[i];
    const [day, month] = dayFirst ? [a, b] : [b, a];
    return { ...r, date: `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}` };
  });
}

const NEEDED = ['title', 'amount', 'category', 'date', 'type'];
const match = (value, options) => options.find((o) => o.toLowerCase() === value.toLowerCase()) ?? value;

export function parseCsv(text) {
  const [head, ...body] = cells(text);
  const names = head.map((h) => h.trim().toLowerCase());
  const missing = NEEDED.filter((n) => !names.includes(n));
  if (missing.length) throw new Error(`Missing column: ${missing.join(', ')}`);

  // blank lines are only dropped at the end, so row numbers in error messages stay right
  while (body.length && body.at(-1).every((v) => !v.trim())) body.pop();
  if (!body.length) throw new Error('The file has no entries.');
  if (body.length > 500) throw new Error('Import at most 500 entries at a time.');

  return fixDates(body.map((row) => {
    const get = (n) => (row[names.indexOf(n)] ?? '').trim();
    return {
      title: get('title'),
      amount: get('amount').replaceAll(',', ''),
      category: match(get('category'), ['Food', 'Travel', 'Bills', 'Other']),
      date: get('date'),
      type: match(get('type'), ['Income', 'Expense']),
      person: get('person'),
    };
  }));
}
