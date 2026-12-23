-- Run once in the Supabase SQL Editor
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  category TEXT NOT NULL,
  date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Income', 'Expense')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Custom categories and people (safe to run again on an existing table)
ALTER TABLE public.expenses DROP CONSTRAINT IF EXISTS expenses_category_check;
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS person TEXT;

-- Accounts: every record belongs to one user. Older rows keep user_id empty and are hidden.
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS expenses_user_id_idx ON public.expenses (user_id);

-- Only the backend (service role key) may touch the table
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO service_role;
