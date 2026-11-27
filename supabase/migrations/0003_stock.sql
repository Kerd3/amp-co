-- Stock owned by the database (code review fix, build step 13).
-- Run once in the Supabase dashboard after 0001 and 0002: SQL Editor, paste, Run.
--
-- Orders now go through place_order(), which checks and reduces stock and saves
-- the order in one transaction, so two shoppers cannot both buy the last unit.
-- The storefront still shows the catalog numbers from src/data/products.ts;
-- this table is the authority at checkout.

create table if not exists public.stock (
  product_id text not null,
  color text not null,
  quantity integer not null check (quantity >= 0),
  primary key (product_id, color)
);

-- Starting stock, copied from src/data/products.ts (a unit test keeps them in step).
insert into public.stock (product_id, color, quantity) values
  ('hp-studio', 'Black', 24),
  ('hp-studio', 'White', 15),
  ('hp-studio', 'Blue', 3),
  ('hp-lite', 'Black', 30),
  ('hp-lite', 'White', 18),
  ('eb-pro', 'Black', 40),
  ('eb-pro', 'White', 35),
  ('eb-basic', 'White', 50),
  ('eb-basic', 'Blue', 20),
  ('wr-watch', 'Black', 12),
  ('wr-watch', 'Silver', 8),
  ('wr-band', 'Black', 0),
  ('wr-band', 'Blue', 0),
  ('sp-tower', 'Black', 14),
  ('sp-tower', 'Blue', 9),
  ('sp-mini', 'Black', 45),
  ('sp-mini', 'White', 30),
  ('sp-mini', 'Blue', 25),
  ('ac-charger', 'White', 60),
  ('ac-powerbank', 'Black', 28),
  ('ac-powerbank', 'White', 16),
  ('ac-cable', 'Black', 120)
on conflict (product_id, color) do nothing;

alter table public.stock enable row level security;
revoke all on public.stock from anon, authenticated;

-- Places an order atomically. p_order holds the row the server built after
-- validating the form and recalculating every price (src/lib/orders.ts).
-- Returns the order id and private view token; was_created is false when the
-- same idempotency key was already used (no second order, no second stock change).
create or replace function public.place_order(p_order jsonb)
returns table (order_id text, order_view_token uuid, was_created boolean)
language plpgsql
set search_path = public
as $$
declare
  v_key uuid := (p_order->>'idempotency_key')::uuid;
  v_line jsonb;
begin
  return query
    select o.id, o.view_token, false from public.orders o where o.idempotency_key = v_key;
  if found then
    return;
  end if;

  -- Lock stock rows in a fixed order so concurrent orders cannot deadlock.
  for v_line in
    select value from jsonb_array_elements(p_order->'items')
    order by value->>'productId', value->>'color'
  loop
    update public.stock s
       set quantity = s.quantity - (v_line->>'quantity')::integer
     where s.product_id = v_line->>'productId'
       and s.color = v_line->>'color'
       and s.quantity >= (v_line->>'quantity')::integer;
    if not found then
      raise exception 'insufficient_stock'
        using detail = (v_line->>'productId') || ':' || (v_line->>'color');
    end if;
  end loop;

  return query
    insert into public.orders
      (currency, items, subtotal, shipping, discount, total, customer, address,
       payment_method, idempotency_key)
    values
      (p_order->>'currency', p_order->'items', (p_order->>'subtotal')::integer,
       (p_order->>'shipping')::integer, (p_order->>'discount')::integer,
       (p_order->>'total')::integer, p_order->'customer', p_order->'address',
       p_order->>'payment_method', v_key)
    returning orders.id, orders.view_token, true;
exception
  -- The same key placed at the same moment by a second request: undo this
  -- attempt's stock changes and return the order the first request saved.
  when unique_violation then
    return query
      select o.id, o.view_token, false from public.orders o where o.idempotency_key = v_key;
end;
$$;

-- Functions are callable by everyone by default; only the server may place orders.
revoke execute on function public.place_order(jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb) to service_role;
