-- AhorroBot · Supabase Schema
-- Run this in the Supabase SQL Editor

-- Users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,
  name text,
  tier text not null default 'free' check (tier in ('free', 'collaborator')),
  upgraded_at timestamptz,
  created_at timestamptz not null default now(),
  active boolean not null default true,
  onboarding_step text not null default 'awaiting_name' check (onboarding_step in ('awaiting_name', 'active'))
);

create index if not exists users_phone_idx on users (phone);

-- Transactions
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12, 0) not null check (amount > 0),
  category text not null check (category in (
    'Comida', 'Transporte', 'Servicios', 'Salud', 'Educación',
    'Ocio', 'Deudas', 'Ahorro', 'Ingreso', 'Otro'
  )),
  description text not null default '',
  raw_message text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_id_idx on transactions (user_id);
create index if not exists transactions_created_at_idx on transactions (user_id, created_at);

-- Monthly reports
create table if not exists monthly_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  month integer not null check (month between 1 and 12),
  year integer not null,
  tier_at_generation text not null check (tier_at_generation in ('free', 'collaborator')),
  total_income numeric(12, 0) not null default 0,
  total_expenses numeric(12, 0) not null default 0,
  pdf_url text,
  sent_at timestamptz,
  unique (user_id, month, year)
);

-- Row Level Security: service role bypasses all policies (used by backend)
alter table users enable row level security;
alter table transactions enable row level security;
alter table monthly_reports enable row level security;
