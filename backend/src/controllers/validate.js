const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
const TYPES = ['Income', 'Expense'];

// Returns { data } with clean fields, or { error } with a message for a 400.
function validate(body = {}) {
  const { title, amount, category, date, type } = body;
  if (typeof title !== 'string' || !title.trim()) return { error: 'Title is required' };
  const n = ['number', 'string'].includes(typeof amount) ? Number(amount) : NaN;
  // limits match the numeric(12,2) column
  if (!(n >= 0.01 && n < 1e10)) return { error: 'Amount must be a number greater than 0 (below 10 billion)' };
  if (!CATEGORIES.includes(category)) return { error: `Category must be one of: ${CATEGORIES.join(', ')}` };
  const day = new Date(`${date}T00:00:00Z`);
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || isNaN(day) || !day.toISOString().startsWith(date)) {
    return { error: 'Date must be a valid date in YYYY-MM-DD format' };
  }
  if (!TYPES.includes(type)) return { error: 'Type must be Income or Expense' };
  return { data: { title: title.trim(), amount: n, category, date, type } };
}

module.exports = validate;
