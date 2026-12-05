-- Treat a repeated delivery-stage submission as a safe retry. This can happen
-- when the first request succeeds but the browser retries before it refreshes.
create or replace function public.advance_customer_delivery(
  p_order_id uuid,
  p_next_stage public.delivery_stage,
  p_tracking_reference text default null,
  p_estimated_at timestamptz default null
)
returns public.delivery_stage
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
  customer_order public.orders%rowtype;
  clean_reference text := nullif(btrim(p_tracking_reference), '');
  event_message text;
begin
  if actor is null or not public.has_permission('manage_orders') then
    raise exception 'You are not authorized to manage customer deliveries.'
      using errcode = '42501';
  end if;
  if p_next_stage not in ('preparing', 'packed', 'out_for_delivery') then
    raise exception 'Choose a valid next delivery step.' using errcode = '22023';
  end if;
  if length(coalesce(clean_reference, '')) > 120
    or (p_estimated_at is not null and p_estimated_at <= now()) then
    raise exception 'Tracking reference or estimated delivery time is invalid.'
      using errcode = '22023';
  end if;

  select * into customer_order
  from public.orders as stored_order
  where stored_order.id = p_order_id
  for update;
  if not found or customer_order.fulfillment_method <> 'delivery'
    or customer_order.delivery_fee_accepted_at is null
    or customer_order.reservation_expires_at <= now() then
    raise exception 'The delivery fee must be accepted and the reservation current.'
      using errcode = 'P0002';
  end if;

  if customer_order.delivery_stage = p_next_stage then
    if p_next_stage = 'out_for_delivery'
      and (customer_order.delivery_tracking_reference is distinct from clean_reference
        or customer_order.delivery_estimated_at is distinct from p_estimated_at) then
      raise exception 'This delivery has already been dispatched with different tracking details.'
        using errcode = 'P0002';
    end if;
    return null;
  end if;

  if customer_order.delivery_stage = 'confirmed' and p_next_stage = 'preparing' then
    update public.orders set status = 'preparing' where id = p_order_id;
    event_message := 'Your order is being prepared.';
  elsif customer_order.delivery_stage = 'preparing' and p_next_stage = 'packed' then
    perform public.mark_order_ready(p_order_id);
    event_message := 'Your order has been packed and is ready for dispatch.';
  elsif customer_order.delivery_stage = 'packed' and p_next_stage = 'out_for_delivery' then
    if customer_order.delivery_fee is null or customer_order.status <> 'ready' then
      raise exception 'The delivery fee and packed order must be confirmed before dispatch.'
        using errcode = 'P0002';
    end if;
    update public.orders
    set delivery_tracking_reference = clean_reference,
        delivery_estimated_at = p_estimated_at,
        reservation_expires_at = 'infinity'::timestamptz
    where id = p_order_id;
    -- Keep the stock reserved while it is physically with the delivery team.
    update public.inventory_reservations
    set expires_at = 'infinity'::timestamptz
    where order_id = p_order_id and status = 'active';
    event_message := 'Your order is out for delivery.';
  else
    raise exception 'This delivery cannot move to the selected step.' using errcode = 'P0002';
  end if;

  update public.orders
  set delivery_stage = p_next_stage, delivery_updated_at = now()
  where id = p_order_id;

  insert into public.order_delivery_events(
    order_id, stage, message, actor_user_id, idempotency_key
  ) values (
    p_order_id, p_next_stage, event_message, actor, p_next_stage::text
  ) on conflict (order_id, idempotency_key) do nothing;
  return p_next_stage;
end;
$$;

revoke all on function public.advance_customer_delivery(
  uuid, public.delivery_stage, text, timestamptz
) from public, anon;
grant execute on function public.advance_customer_delivery(
  uuid, public.delivery_stage, text, timestamptz
) to authenticated;
