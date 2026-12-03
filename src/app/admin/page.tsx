import { Suspense } from "react";
import { redirect } from "next/navigation";
import { serverSupabase } from "@/lib/supabase/server";

async function AdminContent() {
  const client = await serverSupabase();
  if (!client) return <p>Configurez Supabase pour accéder à l’administration.</p>;
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data: allowed, error } = await client.rpc("is_staff");
  if (error || !allowed) redirect("/account");

  const [products, orders, designs] = await Promise.all([
    client.from("products").select("id", { count: "exact", head: true }),
    client.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    client.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  const metrics = [[ "Produits", products ], [ "Commandes en attente", orders ], [ "Profils clients", designs ]] as const;
  return <div className="store-grid">{metrics.map(([label, result]) => (
    <article className="settings" key={label}><h2>{label}</h2><p>{result.error ? "Indisponible" : result.count ?? "Indisponible"}</p></article>
  ))}</div>;
}

export default function Admin() {
  return <main className="studio store-section"><h1>Administration</h1><Suspense fallback={<p>Chargement des statistiques…</p>}><AdminContent /></Suspense></main>;
}
