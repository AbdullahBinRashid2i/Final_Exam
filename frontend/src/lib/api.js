const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path = '', method = 'GET', body) {
  let res;
  try {
    res = await fetch(`${BASE}/api/expenses${path}`, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new Error('Cannot reach the server. Please check that the API is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const getExpenses = () => request();
export const createExpense = (fields) => request('', 'POST', fields);
export const updateExpense = (id, fields) => request(`/${id}`, 'PUT', fields);
export const deleteExpense = (id) => request(`/${id}`, 'DELETE');
