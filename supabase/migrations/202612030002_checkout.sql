alter table public.orders add column delivery jsonb not null default '{}';
alter table public.orders add constraint orders_request unique (owner_id, request_id);

create function public.place_cash_order(p_request uuid, p_delivery jsonb, p_lines jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  customer uuid := auth.uid();
  saved_id uuid;
  line jsonb;
  available public.product_variants%rowtype;
  base integer;
  qty integer;
  price integer;
  total bigint := 8000;
begin
  if customer is null or p_request is null
    or jsonb_typeof(p_delivery) is distinct from 'object'
    or octet_length(p_delivery::text) > 3000
    or exists (select 1 from unnest(array['name','email','phone','region','city','postal','address']) k
      where jsonb_typeof(p_delivery->k) is distinct from 'string' or length(btrim(p_delivery->>k)) not between 1 and 250)
    or jsonb_typeof(p_lines) is distinct from 'array' then
    raise exception 'invalid_order';
  end if;
  if jsonb_array_length(p_lines) not between 1 and 20 then raise exception 'invalid_order'; end if;

  insert into public.orders (owner_id, request_id, total_millimes, delivery)
  values (customer, p_request, 0, p_delivery)
  on conflict (owner_id, request_id) do nothing returning id into saved_id;
  if saved_id is null then
    select id into strict saved_id from public.orders where owner_id = customer and request_id = p_request;
    return saved_id;
  end if;

  for line in select value from jsonb_array_elements(p_lines)
      order by value->>'productId', value->>'size', value->>'color'
  loop
    if jsonb_typeof(line->'quantity') is distinct from 'number'
      or (line->>'quantity') !~ '^[0-9]{1,2}$'
      or jsonb_typeof(line->'print') is distinct from 'object'
      or octet_length((line->'print')::text) > 600 then raise exception 'invalid_order'; end if;
    qty := (line->>'quantity')::integer;
    if qty not between 1 and 20 or exists (
      select 1 from jsonb_each(line->'print') e
      where e.key not in ('Devant', 'Dos', 'Manche gauche', 'Manche droite')
        or jsonb_typeof(e.value) <> 'string' or length(e.value #>> '{}') > 24
    ) then raise exception 'invalid_order'; end if;

    select v.* into available from public.product_variants v
    join public.products p on p.id = v.product_id
    where p.published and p.slug = line->>'productId' and v.size = line->>'size' and v.color = line->>'color'
    for update of v;
    if not found or available.stock < qty then raise exception 'out_of_stock'; end if;
    select price_millimes into strict base from public.products where id = available.product_id and published;

    price := base + 10000 * (select count(*) from jsonb_each_text(line->'print') e where btrim(e.value) <> '');
    update public.product_variants set stock = stock - qty where id = available.id;
    insert into public.order_items (order_id, variant_id, quantity, unit_millimes, design)
    values (saved_id, available.id, qty, price, line->'print');
    total := total + price::bigint * qty;
  end loop;
  if total > 2147483647 then raise exception 'invalid_order'; end if;
  update public.orders set total_millimes = total where id = saved_id;
  return saved_id;
end;
$$;

revoke all on function public.place_cash_order(uuid, jsonb, jsonb) from public;
grant execute on function public.place_cash_order(uuid, jsonb, jsonb) to authenticated;
