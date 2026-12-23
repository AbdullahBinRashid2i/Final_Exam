const db = require('../config/supabase');

// Lets a request through only with a valid login token, and sets req.user.
module.exports = async function requireUser(req, res, next) {
  try {
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!token) return res.status(401).json({ message: 'Please log in' });
    const { data, error } = await db.auth.getUser(token);
    if (error && !(error.status >= 400 && error.status < 500)) throw error;
    if (error) return res.status(401).json({ message: 'Please log in again' });
    req.user = data.user;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
