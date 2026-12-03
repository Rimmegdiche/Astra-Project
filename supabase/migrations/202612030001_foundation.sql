create type public.app_role as enum ('customer', 'admin', 'super_admin');
create type public.order_status as enum (
  'pending', 'confirmed', 'preparing', 'customizing', 'shipped', 'delivered', 'cancelled', 'refunded'
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users on delete cascade,
  role public.app_role not null default 'customer'
);

create function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin', 'super_admin')
  );
$$;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to anon, authenticated;

create function public.create_customer() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, phone)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'first_name', ''), 100),
    left(coalesce(new.raw_user_meta_data->>'last_name', ''), 100),
    left(new.raw_user_meta_data->>'phone', 30));
  insert into public.user_roles (user_id) values (new.id);
  return new;
end;
$$;

revoke all on function public.create_customer() from public;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.create_customer();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  price_millimes integer not null check (price_millimes between 0 and 100000000),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete restrict,
  size text not null,
  color text not null,
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, size, color)
);
create table public.designs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  document jsonb not null check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 250000),
  created_at timestamptz not null default now()
);
create index designs_owner on public.designs(owner_id);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete restrict,
  request_id uuid not null,
  status public.order_status not null default 'pending',
  total_millimes bigint not null check (total_millimes >= 0),
  shipping_millimes integer not null check (shipping_millimes >= 0),
  delivery jsonb not null check (jsonb_typeof(delivery) = 'object'),
  created_at timestamptz not null default now(),
  unique (owner_id, request_id)
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete restrict,
  variant_id uuid not null references public.product_variants on delete restrict,
  quantity integer not null check (quantity between 1 and 20),
  unit_millimes integer not null check (unit_millimes >= 0),
  design jsonb not null default '{}'
);
create index order_items_order on public.order_items(order_id);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.designs enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy profiles_read on public.profiles for select to authenticated
using (id = auth.uid() or public.is_staff());
create policy profiles_edit on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());
create policy roles_read on public.user_roles for select to authenticated
using (user_id = auth.uid());
create policy products_read on public.products for select to anon, authenticated
using (published or public.is_staff());
create policy products_staff on public.products for all to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy variants_read on public.product_variants for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id));
create policy variants_staff on public.product_variants for all to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy designs_owner on public.designs for all to authenticated
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy orders_read on public.orders for select to authenticated
using (owner_id = auth.uid() or public.is_staff());
create policy order_items_read on public.order_items for select to authenticated
using (exists (select 1 from public.orders o where o.id = order_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
select bucket, bucket, bucket = 'product-images', 5242880, array['image/png','image/jpeg','image/webp']
from unnest(array['product-images','customer-designs','design-assets','design-previews','avatars']) as bucket;

create policy images_read on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');
create policy images_staff on storage.objects for all to authenticated
using (bucket_id = 'product-images' and public.is_staff())
with check (bucket_id = 'product-images' and public.is_staff());
create policy private_assets_owner on storage.objects for all to authenticated
using (bucket_id in ('customer-designs','design-assets','design-previews','avatars')
  and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id in ('customer-designs','design-assets','design-previews','avatars')
  and (storage.foldername(name))[1] = auth.uid()::text);
