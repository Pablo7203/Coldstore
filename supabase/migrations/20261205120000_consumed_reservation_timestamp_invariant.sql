-- The original reservation table requires consumed_at for consumed rows and
-- released_at only for released or expired rows. Keep those timestamps aligned
-- when fulfillment updates a reservation to consumed.
create or replace function public.sync_inventory_reservation_consumed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'consumed' then
    new.consumed_at := coalesce(new.consumed_at, now());
    new.released_at := null;
  end if;

  return new;
end;
$$;

drop trigger if exists inventory_reservations_sync_consumed_at
  on public.inventory_reservations;

create trigger inventory_reservations_sync_consumed_at
before insert or update on public.inventory_reservations
for each row
execute function public.sync_inventory_reservation_consumed_at();
