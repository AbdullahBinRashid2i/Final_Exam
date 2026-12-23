const TYPES = ['Income', 'Expense'];

// Returns { data } with clean fields, or { error } with a message for a 400.
function validate(body = {}) {
  const { title, amount, category, date, type, person = '' } = body;
  if (typeof title !== 'string' || !title.trim()) return { error: 'Title is required' };
  const n = ['number', 'string'].includes(typeof amount) ? Number(amount) : NaN;
  // limits match the numeric(12,2) column
  if (!(n >= 0.01 && n < 1e10)) return { error: 'Amount must be a number greater than 0 (below 10 billion)' };
  // Food, Travel, Bills and Other are the built-in choices; users may add their own
  if (typeof category !== 'string' || !category.trim() || category.trim().length > 30) {
    return { error: 'Category is required (30 characters at most)' };
  }
  const day = new Date(`${date}T00:00:00Z`);
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || isNaN(day) || !day.toISOString().startsWith(date)) {
    return { error: 'Date must be a valid date in YYYY-MM-DD format' };
  }
  if (!TYPES.includes(type)) return { error: 'Type must be Income or Expense' };
  if (person !== null && (typeof person !== 'string' || person.trim().length > 40)) {
    return { error: 'Person must be a name of 40 characters at most' };
  }
  return {
    data: { title: title.trim(), amount: n, category: category.trim(), date, type, person: person?.trim() || null },
  };
}

module.exports = validate;
