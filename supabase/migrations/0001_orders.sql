-- Amp & Co. orders table (build step 10).
-- Run once in the Supabase dashboard: SQL Editor, paste this file, Run.
--
-- Security model (docs/SPEC.md, "Architecture rules"):
-- * Only the server inserts orders, using the service role key from .env.local.
-- * Row Level Security is on with no policies, so the public (anon) and signed-in
--   roles can neither read nor write this table.
-- * Order status is changed by hand in the Supabase dashboard (spec: no admin panel).

create sequence if not exists public.order_number_seq start 1;

create table if not exists public.orders (
  -- Readable order number, for example AMP-2026-000123.
  id text primary key
    default 'AMP-' || to_char(now() at time zone 'utc', 'YYYY') || '-'
      || lpad(nextval('public.order_number_seq')::text, 6, '0'),
  created_at timestamptz not null default now(),

  currency text not null check (currency in ('USD', 'PHP', 'EUR', 'GBP')),

  -- Snapshot of each line at the moment of ordering:
  -- [{ "productId", "name", "color", "quantity", "unitPrice" }]
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),

  -- Money in the smallest unit (cents, centavos, pence), recalculated by the server.
  subtotal integer not null check (subtotal >= 0),
  shipping integer not null check (shipping >= 0),
  discount integer not null check (discount >= 0),
  total integer not null check (total >= 0),

  -- { "fullName", "phone" (international format), "email" }
  customer jsonb not null,
  -- { "country", "line1", "line2", "barangay", "city", "region", "postalCode", "notes" }
  address jsonb not null,

  payment_method text not null default 'COD' check (payment_method = 'COD'),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),

  -- One key per checkout attempt, so a double click or a retry after a network
  -- error can never create a second order.
  idempotency_key uuid not null unique
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);

alter table public.orders enable row level security;
-- No policies on purpose: only the service role (server) can use this table.
revoke all on public.orders from anon, authenticated;
revoke all on sequence public.order_number_seq from anon, authenticated;
