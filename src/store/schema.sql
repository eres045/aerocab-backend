-- AeroCab persistent store schema (Supabase PostgreSQL)
CREATE TABLE IF NOT EXISTS public.aerocab_store (
  key text PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security so anon/public keys cannot access backend state.
-- Backend connects with service_role key (bypasses RLS safely on server).
ALTER TABLE public.aerocab_store ENABLE ROW LEVEL SECURITY;

GRANT ALL PRIVILEGES ON TABLE public.aerocab_store TO service_role;
