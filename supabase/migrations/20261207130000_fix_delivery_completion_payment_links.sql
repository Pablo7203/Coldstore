-- Allow delivery fulfillment to finish for both cash and verified Paystack
-- orders without weakening protection for the financial fields on payments.

create or replace function public.prevent_payment_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE'
    and old.sale_id is null
    and old.order_id is not null
    and old.method = 'paystack'
    and old.provider = 'paystack'
    and old.status = 'recorded'
    and new.sale_id is not null
    and (new.id, new.customer_id, new.order_id, new.method, new.amount, new.status,
      new.provider, new.provider_reference, new.client_operation_id, new.recorded_by,
      new.occurred_at, new.created_at)
      is not distinct from
      (old.id, old.customer_id, old.order_id, old.method, old.amount, old.status,
      old.provider, old.provider_reference, old.client_operation_id, old.recorded_by,
      old.occurred_at, old.created_at)
    and exists (
      select 1
      from public.sales as sale
      join public.orders as customer_order on customer_order.id = old.order_id
      where sale.id = new.sale_id
        and sale.customer_id is not distinct from customer_order.customer_id
        and sale.total = old.amount
        and sale.client_operation_id = old.order_id
        and sale.status = 'completed'
        and sale.channel = 'pos'
    ) then
    return new;
  end if;

  raise exception 'Completed payment records are immutable.' using errcode = '42501';
end;
$$;
revoke all on function public.prevent_payment_mutation() from public, anon, authenticated;

-- Customer order fulfillment stores both the customer and order links on its
-- payment row; permit that valid, recorded payment shape explicitly.
alter table public.payments drop constraint if exists payments_reference_check;
alter table public.payments add constraint payments_reference_check check (
  (sale_id is not null and customer_id is null) or
  (sale_id is not null and method = 'credit' and customer_id is not null and status = 'outstanding') or
  (sale_id is not null and order_id is not null and customer_id is not null
    and method in ('cash', 'paystack') and status = 'recorded') or
  (order_id is not null and customer_id is null) or
  (sale_id is null and order_id is null and customer_id is not null
    and method in ('cash', 'external_momo') and status = 'recorded')
);
