-- Run this in Supabase SQL Editor.
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  plan text not null check (plan in ('Trial Day','Weekly','Monthly')),
  amount integer not null check (amount in (120,660,2600)),
  start_date date not null,
  delivery_area text not null check (delivery_area in ('Mulund','Thane','Bhandup','Kanjurmarg','Vikhroli')),
  note text,
  status text not null default 'New' check (status in ('New','Confirmed','Delivered')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;
-- No public policies: browser clients cannot read or modify orders.
-- Server routes use the service-role key only after validating the owner session.
create index if not exists orders_created_at_idx on public.orders(created_at desc);
