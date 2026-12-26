-- Hower Commerce — Supabase Inquiries Schema
-- Run this once in your Supabase SQL Editor (Project: wbhhvqpzymikhdqiohyz)

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  client_ref text not null unique,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (char_length(phone) between 7 and 40),
  business_name text not null check (char_length(business_name) between 1 and 140),
  service text not null check (char_length(service) between 2 and 120),
  package_plan text null check (package_plan is null or char_length(package_plan) <= 100),
  message text not null check (char_length(message) between 10 and 2000),
  source text not null default 'contact_form' check (source = 'contact_form'),
  firebase_uid text null check (firebase_uid is null or char_length(firebase_uid) <= 128),
  status text not null default 'new' check (status in ('new', 'in_review', 'contacted', 'closed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);
create index if not exists idx_inquiries_status on public.inquiries (status);

-- Enable Row Level Security so public visitors can submit inquiries
-- without ever reading, editing, or deleting other customers' records.
alter table public.inquiries enable row level security;

drop policy if exists "Allow public inquiry inserts" on public.inquiries;
create policy "Allow public inquiry inserts"
  on public.inquiries
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and source = 'contact_form'
    and char_length(full_name) between 2 and 120
    and char_length(email) between 5 and 200
    and char_length(phone) between 7 and 40
    and char_length(business_name) between 1 and 140
    and char_length(service) between 2 and 120
    and char_length(message) between 10 and 2000
  );

-- Note: SELECT, UPDATE, and DELETE remain restricted to the Supabase dashboard / service_role
-- so incoming customer contact details stay private.
