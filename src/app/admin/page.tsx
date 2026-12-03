import { privateMetadata } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { money } from "@/lib/catalog";
import { serverSupabase } from "@/lib/supabase/server";
import { SeoManagement } from "./seo-management";

async function AdminContent() {
  const client = await serverSupabase();
  if (!client) return <p>Configurez Supabase pour accéder à l’administration.</p>;
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data: allowed, error } = await client.rpc("is_staff");
  if (error) return <p role="alert">Impossible de vérifier votre rôle. Vérifiez que les migrations Supabase ont été appliquées.</p>;
  if (allowed !== true) return <><p role="alert">Votre compte ne dispose pas d’un rôle administrateur.</p><Link href="/account">Revenir à mon compte</Link></>;

  const [products, orders, profiles] = await Promise.all([
    client.from("products").select("id,name,price_millimes,published", { count: "exact" }).order("name").limit(50),
    client.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    client.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  const metrics = [["Produits", products], ["Commandes en attente", orders], ["Profils clients", profiles]] as const;
  return <><div className="store-grid">{metrics.map(([label, result]) => (
    <article className="settings" key={label}><h2>{label}</h2><p>{result.error ? "Indisponible" : result.count ?? "Indisponible"}</p></article>
  ))}</div>
    <section className="store-section" aria-labelledby="admin-products">
      <h2 id="admin-products">Catalogue</h2>
      {products.error ? <p role="alert">Impossible de charger les produits.</p> :
        !products.data.length ? <p>Aucun produit enregistré.</p> :
        <div className="store-grid">{products.data.map((product) => (
          <article className="settings" key={product.id}>
            <h3>{product.name}</h3>
            <p>{money(product.price_millimes)} · {product.published ? "Publié" : "Brouillon"}</p>
          </article>
        ))}</div>}
    </section>
    <SeoManagement client={client} />
  </>;
}

export const metadata = privateMetadata("Administration", "Gérez la boutique Astra Studio.");

export default function Admin() {
  return <main className="studio store-section"><h1>Administration</h1><Suspense fallback={<p>Chargement des statistiques…</p>}><AdminContent /></Suspense></main>;
}
