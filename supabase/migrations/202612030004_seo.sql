create table public.seo_settings (
  target text primary key,
  settings jsonb not null default '{}' check (jsonb_typeof(settings) = 'object'),
  check (target in ('/', '/shop', '/studio') or target ~ '^product:[0-9a-f-]{36}$')
);

create table public.product_slug_redirects (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  product_id uuid not null references public.products on delete cascade
);

alter table public.products add column content_updated_at timestamptz;
alter table public.products alter column content_updated_at set default now();

create function public.track_product_content_change() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.content_updated_at := now();
  return new;
end;
$$;
create trigger track_product_content_change before update of slug, name, description, price_millimes, published
on public.products for each row
when ((old.slug, old.name, old.description, old.price_millimes, old.published)
   is distinct from (new.slug, new.name, new.description, new.price_millimes, new.published))
execute function public.track_product_content_change();

alter table public.seo_settings enable row level security;
alter table public.product_slug_redirects enable row level security;
grant select on public.seo_settings, public.product_slug_redirects to anon, authenticated;
grant insert, update on public.seo_settings to authenticated;

create policy seo_public on public.seo_settings for select to anon, authenticated using (
  target in ('/', '/shop', '/studio')
  or exists (select 1 from public.products p where target = 'product:' || p.id::text and p.published)
);
create policy seo_staff on public.seo_settings for all to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy redirects_public on public.product_slug_redirects for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and (p.published or public.is_staff())));

create function public.save_product_seo(product uuid, new_slug text, options jsonb, new_alias text default null) returns void
language plpgsql security definer set search_path = ''
as $$
declare old_slug text;
begin
  if not public.is_staff() then raise exception 'Access denied' using errcode = '42501'; end if;
  if new_slug is null or new_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(new_slug) > 120 then
    raise exception 'Invalid slug';
  end if;
  select slug into strict old_slug from public.products where id = product for update;
  if old_slug <> new_slug then
    -- Reserve previous URLs and allow restoring a previous slug for the same product.
    insert into public.product_slug_redirects (slug, product_id) values (new_slug, product)
    on conflict (slug) do nothing;
    if not exists (select 1 from public.product_slug_redirects where slug = new_slug and product_id = product) then
      raise exception 'Slug already reserved';
    end if;
    update public.products set slug = new_slug where id = product;
    delete from public.product_slug_redirects where slug = new_slug and product_id = product;
    insert into public.product_slug_redirects (slug, product_id) values (old_slug, product);
    update public.seo_settings
    set settings = jsonb_set(settings, '{canonical}', to_jsonb('/shop/' || new_slug))
    where settings->>'canonical' = '/shop/' || old_slug;
  end if;
  if new_alias is not null then
    if new_alias !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(new_alias) > 120
      or exists (select 1 from public.products where slug = new_alias) then
      raise exception 'Invalid or occupied redirect source';
    end if;
    insert into public.product_slug_redirects (slug, product_id) values (new_alias, product)
    on conflict (slug) do nothing;
    if not exists (select 1 from public.product_slug_redirects where slug = new_alias and product_id = product) then
      raise exception 'Redirect source already reserved';
    end if;
  end if;
  insert into public.seo_settings (target, settings) values ('product:' || product::text, options)
  on conflict (target) do update set settings = excluded.settings;
end;
$$;
revoke all on function public.save_product_seo(uuid, text, jsonb, text) from public;
grant execute on function public.save_product_seo(uuid, text, jsonb, text) to authenticated;

-- Keep the checkout RPC compatible with carts created before a slug change.
-- The original RPC includes 8 TND in the total and omits this column on insert.
alter table public.orders alter column shipping_millimes set default 8000;
alter function public.place_cash_order(uuid, jsonb, jsonb) rename to place_cash_order_current_slugs;
revoke all on function public.place_cash_order_current_slugs(uuid, jsonb, jsonb) from public, anon, authenticated;
create function public.place_cash_order(p_request uuid, p_delivery jsonb, p_lines jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare rewritten jsonb;
begin
  if auth.uid() is null or jsonb_typeof(p_lines) is distinct from 'array' then
    raise exception 'invalid_order';
  end if;
  if jsonb_array_length(p_lines) not between 1 and 20 then raise exception 'invalid_order'; end if;
  -- Prevent renames between alias resolution and stock allocation.
  perform p.id from public.products p
    where p.slug in (select value->>'productId' from jsonb_array_elements(p_lines))
       or p.id in (select r.product_id from public.product_slug_redirects r
         where r.slug in (select value->>'productId' from jsonb_array_elements(p_lines)))
    order by p.id for share;
  select jsonb_agg(case when p.slug is null or current_product.id is not null then item.value
    else jsonb_set(item.value, '{productId}', to_jsonb(p.slug)) end order by item.ordinality)
  into rewritten
  from jsonb_array_elements(p_lines) with ordinality item
  left join public.products current_product on current_product.slug = item.value->>'productId'
  left join public.product_slug_redirects r on r.slug = item.value->>'productId'
  left join public.products p on p.id = r.product_id;
  return public.place_cash_order_current_slugs(p_request, p_delivery, rewritten);
end;
$$;
revoke all on function public.place_cash_order(uuid, jsonb, jsonb) from public;
grant execute on function public.place_cash_order(uuid, jsonb, jsonb) to authenticated;
