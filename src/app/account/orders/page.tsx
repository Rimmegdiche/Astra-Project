import { privateMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { money } from "@/lib/catalog";
import { serverSupabase } from "@/lib/supabase/server";

const statusNames: Record<string, string> = {
  pending: "En attente", confirmed: "Confirmée", preparing: "En préparation",
  customizing: "En personnalisation", shipped: "Expédiée", delivered: "Livrée",
  cancelled: "Annulée", refunded: "Remboursée",
};

async function Orders() {
  const client = await serverSupabase();
  if (!client) return <p>Le service de commande doit être configuré.</p>;
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data, error } = await client.from("orders")
    .select("id,status,total_millimes,created_at").eq("owner_id", user.id)
    .order("created_at", { ascending: false }).limit(50);
  if (error) return <p>Historique momentanément indisponible.</p>;
  if (!data.length) return <p>Vos commandes apparaîtront ici après votre premier achat.</p>;
  return <div className="store-grid">{data.map((order) => (
    <article className="settings" key={order.id}>
      <p>{statusNames[order.status] ?? order.status} · {money(order.total_millimes)}</p>
      <Link href={`/order-confirmation/${order.id}`}>Commande {order.id.slice(0, 8)}</Link>
    </article>
  ))}</div>;
}

export const metadata = privateMetadata("Mes commandes", "Consultez votre historique de commandes.");

export default function Page() {
  return <main className="studio store-section"><h1>Mes commandes</h1><Suspense fallback={<p>Chargement…</p>}><Orders /></Suspense></main>;
}
