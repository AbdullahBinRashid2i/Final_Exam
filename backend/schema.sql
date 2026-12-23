-- Run once in the Supabase SQL Editor
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  category TEXT NOT NULL CHECK (category IN ('Food', 'Travel', 'Bills', 'Other')),
  date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Income', 'Expense')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Only the backend (service role key) may touch the table
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO service_role;
