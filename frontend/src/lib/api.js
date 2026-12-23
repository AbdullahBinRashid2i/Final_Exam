const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const KEY = 'session';

// shortcut: tokens live in localStorage (readable by injected scripts); move to httpOnly cookies for real users
export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};
const setSession = (session) => localStorage.setItem(KEY, JSON.stringify(session));
export const logout = () => localStorage.removeItem(KEY);

async function send(path, method = 'GET', body, token) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `Request failed (${res.status})`), { status: res.status });
  return data;
}

async function signIn(path, fields) {
  const session = await send(path, 'POST', fields);
  setSession(session);
  return session;
}
export const login = (fields) => signIn('/auth/login', fields);
export const signup = (fields) => signIn('/auth/signup', fields);

// A refresh token works once, so parallel requests share one refresh.
let refreshing = null;
const refresh = () =>
  (refreshing ??= signIn('/auth/refresh', { refresh_token: getSession()?.refresh_token }).finally(() => (refreshing = null)));

async function request(path = '', method, body) {
  const url = `/expenses${path}`;
  try {
    return await send(url, method, body, getSession()?.access_token);
  } catch (err) {
    if (err.status !== 401) throw err;
    try {
      await refresh();
    } catch (e) {
      // only a rejected token ends the session; a network error does not
      throw e.status === 400 || e.status === 401 ? Object.assign(e, { status: 401 }) : e;
    }
    return send(url, method, body, getSession().access_token);
  }
}

export const getExpenses = () => request();
export const createExpense = (fields) => request('', 'POST', fields);
export const updateExpense = (id, fields) => request(`/${id}`, 'PUT', fields);
export const importExpenses = (rows) => request('/import', 'POST', { rows });
export const deleteExpense = (id) => request(`/${id}`, 'DELETE');
