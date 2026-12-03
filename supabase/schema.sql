-- Slice & Spice: orders table.
-- Run this once in the Supabase SQL editor, then set VITE_SUPABASE_URL and
-- VITE_SUPABASE_ANON_KEY in a .env.local file. Without those the app stores
-- orders in the browser (localStorage) instead.

create table if not exists public.orders (
  id                   text primary key,
  created_at           timestamptz not null default now(),
  customer             jsonb not null,
  address              jsonb not null,
  position             jsonb not null,
  approximate_location boolean not null default false,
  cart                 jsonb not null,
  subtotal             numeric(8, 2) not null,
  delivery_fee         numeric(8, 2) not null default 0,
  discount             numeric(8, 2) not null default 0,
  promo_code           text not null default '',
  priority             boolean not null default false,
  priority_price       numeric(8, 2) not null default 0,
  tip                  numeric(8, 2) not null default 0,
  total                numeric(8, 2) not null,
  payment              jsonb not null,
  status               text not null default 'received',
  route                jsonb,
  route_distance       numeric,
  route_duration       numeric,
  driver               jsonb,
  estimated_delivery   timestamptz,
  box_note             text not null default '' check (char_length(box_note) <= 40),
  rating               smallint check (rating between 1 and 5),
  review               text
);

alter table public.orders enable row level security;

-- Demo policies: anyone with the anon key can place an order and look one up.
-- Order ids are random, but a real shop should put lookups behind auth or an RPC,
-- since these policies also allow listing every order (names, phones, addresses).
drop policy if exists "orders insert" on public.orders;
drop policy if exists "orders read" on public.orders;
drop policy if exists "orders update" on public.orders;

create policy "orders insert" on public.orders for insert to anon with check (true);
create policy "orders read" on public.orders for select to anon using (true);
create policy "orders update" on public.orders for update to anon using (true) with check (true);

-- Customers may only change these columns (priority upgrade and rating).
revoke update on public.orders from anon;
grant update (priority, priority_price, total, estimated_delivery, rating, review)
  on public.orders to anon;
