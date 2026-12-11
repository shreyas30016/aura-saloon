-- Aura Unisex Salon & Studio — Supabase Database Schema & RLS Policies
-- Run this in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Services table
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Hair', 'Skin', 'Grooming', 'Makeup', 'Bridal')),
  price integer not null check (price >= 0),
  duration_minutes integer not null default 45 check (duration_minutes > 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Bookings table
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete restrict,
  stylist_name text,
  customer_name text not null,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  date date not null,
  time_slot text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_bookings_date_status on public.bookings (date, status);
create index if not exists idx_services_category_active on public.services (category, active);

-- 3. Row Level Security (RLS)
alter table public.services enable row level security;
alter table public.bookings enable row level security;

-- Services: public can read active services; authenticated owner can manage all services
drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services"
  on public.services
  for select
  to anon, authenticated
  using (active = true or auth.uid() is not null);

drop policy if exists "Owner can manage services" on public.services;
create policy "Owner can manage services"
  on public.services
  for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- Bookings: anyone can insert a pending booking; ONLY logged-in owner can read/update customer details
drop policy if exists "Anyone can insert pending booking" on public.bookings;
create policy "Anyone can insert pending booking"
  on public.bookings
  for insert
  to anon, authenticated
  with check (status = 'pending');

drop policy if exists "Owner can read bookings" on public.bookings;
create policy "Owner can read bookings"
  on public.bookings
  for select
  to authenticated
  using (auth.uid() is not null);

drop policy if exists "Owner can update bookings" on public.bookings;
create policy "Owner can update bookings"
  on public.bookings
  for update
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- 4. Secure RPC to expose ONLY occupied time slots for a date (never customer names or phones)
create or replace function public.get_booked_slots(target_date date)
returns table (time_slot text)
language sql
security definer
set search_path = public
as $$
  select b.time_slot
  from public.bookings b
  where b.date = target_date
    and b.status in ('pending', 'confirmed');
$$;

revoke all on function public.get_booked_slots(date) from public;
grant execute on function public.get_booked_slots(date) to anon, authenticated;
