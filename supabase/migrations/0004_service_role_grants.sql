-- Build step 13: explicit privileges for the server's role.
--
-- Newer Supabase projects no longer give service_role read and write access to
-- new tables in the public schema automatically, so place_order() (which runs
-- as the caller) failed with "permission denied for table orders". Grant only
-- what the server uses:
-- * orders: insert new orders (place_order) and read them (order page, retries)
-- * stock: read and reduce quantities (place_order)
-- * order_number_seq: next order number (the orders.id default)
-- anon and authenticated stay without access (0001 and 0003 revoke it).

grant select, insert on public.orders to service_role;
grant select, update on public.stock to service_role;
grant usage, select on sequence public.order_number_seq to service_role;
