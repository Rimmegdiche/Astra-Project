grant select on public.products, public.product_variants to anon;
grant select, insert, update, delete on public.products, public.product_variants to authenticated;
grant select on public.profiles, public.user_roles, public.orders, public.order_items to authenticated;
grant update (first_name, last_name, phone) on public.profiles to authenticated;
grant select, insert, update, delete on public.designs to authenticated;
revoke insert, update, delete, truncate on public.user_roles from anon, authenticated;

insert into public.profiles (id, first_name, last_name, phone)
select id, left(coalesce(raw_user_meta_data->>'first_name', ''), 100),
  left(coalesce(raw_user_meta_data->>'last_name', ''), 100), left(raw_user_meta_data->>'phone', 30)
from auth.users on conflict (id) do nothing;

insert into public.user_roles (user_id)
select id from auth.users on conflict (user_id) do nothing;
