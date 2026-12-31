-- Two fixes, both verified against the live database before writing.

-- 1. Drop the "self update" policy on public.users.
--
-- It allowed any signed-in user to update their own row, and RLS cannot
-- restrict columns - so this succeeded with the public anon key:
--
--   update public.users set role = 'admin', is_active = true
--    where id = auth.uid();
--
-- Confirmed: pg_policies shows self update with using/with_check
-- (auth.uid() = id), and has_column_privilege('authenticated', 'public.users',
-- 'role', 'UPDATE') is true.
--
-- The app never updates a user's own row - only admins manage members, through
-- the "admin manage users" policy. So this policy is not needed at all.

drop policy if exists "self update" on public.users;

-- 2. Insert an order and its shares in one transaction.
--
-- They were two separate calls. If the shares insert failed, the order stayed:
-- on the orders list, in the mess totals, and owed by nobody. The money
-- silently disappeared.
--
-- security invoker (the default) so RLS still applies to both inserts - the
-- order must be created_by auth.uid(), and the shares are checked against the
-- order's owner, which is visible inside the same transaction.

create or replace function public.log_orders(p_orders jsonb, p_shares jsonb)
returns void
language plpgsql
security invoker
as $$
begin
  insert into public.orders (
    id, order_date, mess_id, tiffin_type, unit_price,
    created_by, batch_id, notes, full_qty, half_qty
  )
  select
    (o->>'id')::uuid,
    (o->>'order_date')::date,
    (o->>'mess_id')::uuid,
    o->>'tiffin_type',
    (o->>'unit_price')::numeric,
    (o->>'created_by')::uuid,
    nullif(o->>'batch_id', '')::uuid,
    o->>'notes',
    (o->>'full_qty')::int,
    (o->>'half_qty')::int
  from jsonb_array_elements(p_orders) o;

  insert into public.order_shares (order_id, user_id, share_amount)
  select
    (s->>'order_id')::uuid,
    (s->>'user_id')::uuid,
    (s->>'share_amount')::numeric
  from jsonb_array_elements(p_shares) s;
end;
$$;

grant execute on function public.log_orders(jsonb, jsonb) to authenticated;
