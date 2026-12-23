const db = require('../config/supabase');

const badInput = ({ email, password } = {}) => {
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) return 'Enter a valid email';
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return 'Password must be 8 to 72 characters';
  }
  return null;
};

const clientError = (error) => error?.status >= 400 && error.status < 500;

// Turns a Supabase auth result into our response; `rejected` is the message for bad credentials.
function reply(res, status, { data, error }, rejected) {
  if (error?.status === 429) return res.status(429).json({ message: 'Too many attempts, try again soon' });
  if (clientError(error)) return res.status(401).json({ message: rejected });
  if (error) throw error;
  const { access_token, refresh_token, user } = data.session;
  res.status(status).json({ access_token, refresh_token, user: { id: user.id, email: user.email } });
}

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.signup = handle(async (req, res) => {
  const invalid = badInput(req.body);
  if (invalid) return res.status(400).json({ message: invalid });
  const { email, password } = req.body;
  // email_confirm: the account works at once, so the address is not verified
  const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error?.code === 'email_exists') return res.status(400).json({ message: 'This email already has an account' });
  // 401/403 here means the server key is wrong, which is our fault and not the visitor's
  if (error && (!clientError(error) || [401, 403].includes(error.status))) throw error;
  if (error) return res.status(400).json({ message: error.message });
  reply(res, 201, await db.create().auth.signInWithPassword({ email, password }), 'Wrong email or password');
});

exports.login = handle(async (req, res) => {
  const invalid = badInput(req.body);
  if (invalid) return res.status(400).json({ message: invalid });
  const { email, password } = req.body;
  reply(res, 200, await db.create().auth.signInWithPassword({ email, password }), 'Wrong email or password');
});

exports.refresh = handle(async (req, res) => {
  const { refresh_token } = req.body ?? {};
  if (typeof refresh_token !== 'string' || !refresh_token) return res.status(400).json({ message: 'Missing token' });
  reply(res, 200, await db.create().auth.refreshSession({ refresh_token }), 'Please log in again');
});
