-- Données de démonstration à charger uniquement dans un environnement de test.
insert into public.products (slug, name, description, price_millimes, published)
values
  ('classic', 'Hoodie classique', 'Une coupe droite pour le quotidien.', 89000, true),
  ('oversize', 'Hoodie oversize', 'Épaules tombantes et volume généreux.', 109000, true),
  ('zip', 'Hoodie zippé', 'Une fermeture intégrale.', 119000, true)
on conflict (slug) do nothing;

insert into public.product_variants (product_id, size, color, stock)
select p.id, sizes.size, colors.color, 10
from public.products p
cross join unnest(array['XS','S','M','L','XL','XXL']) as sizes(size)
cross join unnest(array['Carbone','Craie','Sable','Forêt','Argile']) as colors(color)
where p.slug in ('classic','oversize','zip')
on conflict (product_id, size, color) do nothing;
