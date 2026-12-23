# Personal Expense Tracker

Full-stack CRUD app: Next.js (frontend) → Express REST API (backend) → Supabase PostgreSQL.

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

Already created the table earlier? Run `backend/schema.sql` again. It adds custom categories and the `person` column without deleting data.

## API
| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| GET | /api/expenses (`?category=Food` optional) | none | 200 | 500 |
| GET | /api/expenses/:id | none | 200 | 404, 500 |
| POST | /api/expenses | title, amount, category, date, type, person (optional) | 201 | 400, 500 |
| PUT | /api/expenses/:id | title, amount, category, date, type, person (optional) | 200 | 400, 404, 500 |
| DELETE | /api/expenses/:id | none | 200 | 404, 500 |

`postman_collection.json` has a ready request for each, plus a 400 and a 404 case.

## Deploy
1. **Backend on Render:** New Web Service from the GitHub repo. Root directory `backend`, build `npm install`, start `npm start`. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (the secret key) and `FRONTEND_URL`. Don't set `PORT`.
2. **Frontend on Vercel:** import the same repo with the repo root as root directory (`vercel.json` points to `frontend`). Set `NEXT_PUBLIC_API_URL` to the Render URL.
3. Set `FRONTEND_URL` on Render to the final Vercel URL. If you change `NEXT_PUBLIC_API_URL`, redeploy on Vercel.
