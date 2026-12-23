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

## API
| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| GET | /api/expenses (`?category=Food` optional) | none | 200 | 500 |
| GET | /api/expenses/:id | none | 200 | 404, 500 |
| POST | /api/expenses | title, amount, category, date, type | 201 | 400, 500 |
| PUT | /api/expenses/:id | title, amount, category, date, type | 200 | 400, 404, 500 |
| DELETE | /api/expenses/:id | none | 200 | 404, 500 |

`postman_collection.json` has a ready request for each, plus a 400 and a 404 case.

## Deploy
1. **Backend (Render or Railway):** root directory `backend`, build `npm install`, start `npm start`. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FRONTEND_URL` (the Vercel URL). The host sets `PORT`.
2. **Frontend (Vercel):** root directory `frontend`. Set `NEXT_PUBLIC_API_URL` to the backend URL before building.
3. Set `FRONTEND_URL` on the backend to the final Vercel URL and redeploy it.
