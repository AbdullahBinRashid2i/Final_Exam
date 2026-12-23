require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const expenses = require('./routes/expenses');
const auth = require('./routes/auth');
const requireUser = require('./middleware/auth');

const app = express();
const origins = ['http://localhost:3000', 'https://final-exam-livid-phi.vercel.app', process.env.FRONTEND_URL?.replace(/\/$/, '')].filter(Boolean);

app.use(cors({ origin: origins }));
app.use(express.json());
app.use('/api/auth', auth);
app.use('/api/expenses', requireUser, expenses);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on port ${port}`));
