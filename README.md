# Personal Expense Tracker

Full-stack CRUD app: Next.js (frontend) → Express REST API (backend) → Supabase PostgreSQL.

## How to use
1. Open the app and tap **Create account** (email and a password of 8+ characters). Next time, log in.
2. **+** adds an entry: choose Expense or Income, then amount, title, category, date and, if you like, a person. Pick **+ New category** to make your own.
3. **Home** shows your balance and charts, **Records** lists entries (search, filter, edit, delete) and **Insights** shows monthly changes and yearly savings.

### Import from Excel or CSV
At the bottom of any page: **Import CSV**. **Sample file** downloads an example (also at `frontend/public/sample-expenses.csv`).

The first row must be these column names. In Excel, use **File > Save As > CSV UTF-8**.

| Column | What to write |
|---|---|
| title | any text |
| amount | a number above 0 |
| category | Food, Travel, Bills, Other or your own |
| date | `2026-12-23` (Excel's `12/23/2026` or `23/12/2026` also works when the file shows which is the day) |
| type | Income or Expense |
| person | optional |

Up to 500 rows per file. If any row is wrong nothing is saved, and the app says which row. Importing the same file twice adds everything twice.

## Folders
- `frontend/` Next.js (App Router, React, Tailwind CSS)
- `backend/` Node.js + Express REST API. Only this app talks to the database.

## Run locally (Node 22+)
1. In Supabase, open the SQL Editor and run `backend/schema.sql`.
2. Backend:
   ```
   cd backend
   npm install
   cp .env.example .env      # then fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
   npm start                 # http://localhost:5000
   ```
3. Frontend (second terminal):
   ```
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev               # http://localhost:3000
   ```
Backend validation tests: `cd backend && npm test`. On Windows use `copy` instead of `cp`.

Already created the table earlier? Run `backend/schema.sql` again. It adds custom categories, the `person` column and accounts without deleting data.

## API
Sign up or log in first, then send `Authorization: Bearer <access_token>` with every `/api/expenses` request. Without it the API answers 401. Each user only sees their own records.

| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| POST | /api/auth/signup | email, password (8+ characters) | 201 | 400, 500 |
| POST | /api/auth/login | email, password | 200 | 400, 401, 500 |
| POST | /api/auth/refresh | refresh_token | 200 | 400, 401, 500 |
| GET | /api/expenses (`?category=Food` optional) | none | 200 | 401, 500 |
| GET | /api/expenses/:id | none | 200 | 401, 404, 500 |
| POST | /api/expenses | title, amount, category, date, type, person (optional) | 201 | 400, 401, 500 |
| POST | /api/expenses/import | rows: 1 to 500 entries | 201 | 400, 401, 413, 500 |
| PUT | /api/expenses/:id | title, amount, category, date, type, person (optional) | 200 | 400, 401, 404, 500 |
| DELETE | /api/expenses/:id | none | 200 | 401, 404, 500 |

`postman_collection.json` signs in (run 0a or 0b first), then has a ready request for each, plus a 400 and a 404 case.

## Deploy
1. **Backend on Render:** New Web Service from the GitHub repo. Root directory `backend`, build `npm install`, start `npm start`. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (the secret key) and `FRONTEND_URL`. Don't set `PORT`.
2. **Frontend on Vercel:** import the same repo with the repo root as root directory (`vercel.json` points to `frontend`). Set `NEXT_PUBLIC_API_URL` to the Render URL.
3. Set `FRONTEND_URL` on Render to the final Vercel URL. If you change `NEXT_PUBLIC_API_URL`, redeploy on Vercel.
