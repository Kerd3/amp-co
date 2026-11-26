-- Private link token for the order confirmation page (build step 11).
-- Run once in the Supabase dashboard after 0001_orders.sql: SQL Editor, paste, Run.
--
-- Order numbers count up (AMP-2026-000001, 000002, ...), so they are easy to guess.
-- The confirmation page therefore needs this random token as well, which only the
-- shopper who placed the order receives. Without it the page shows "not found".

alter table public.orders
  add column if not exists view_token uuid not null default gen_random_uuid();
