-- Run this once in your Supabase Project -> SQL Editor

CREATE TABLE IF NOT EXISTS public.donors (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  blood_group TEXT NOT NULL,
  phone TEXT NOT NULL,
  alt_phone TEXT DEFAULT '',
  district TEXT NOT NULL,
  upazila TEXT DEFAULT '',
  address TEXT NOT NULL,
  age INTEGER,
  weight INTEGER,
  last_date TEXT DEFAULT '',
  available BOOLEAN NOT NULL DEFAULT TRUE,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.requests (
  id BIGSERIAL PRIMARY KEY,
  patient TEXT NOT NULL,
  blood_group TEXT NOT NULL,
  bags INTEGER NOT NULL DEFAULT 1,
  needed_date TEXT NOT NULL,
  hospital TEXT NOT NULL,
  district TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  blood_group TEXT NOT NULL,
  district TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) with open policies for the public blood directory
ALTER TABLE public.donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "donors_public_all" ON public.donors;
CREATE POLICY "donors_public_all" ON public.donors FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "requests_public_all" ON public.requests;
CREATE POLICY "requests_public_all" ON public.requests FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "users_public_all" ON public.users;
CREATE POLICY "users_public_all" ON public.users FOR ALL USING (true) WITH CHECK (true);
