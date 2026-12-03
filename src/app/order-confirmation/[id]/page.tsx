import { privateMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { money } from "@/lib/catalog";
import { serverSupabase } from "@/lib/supabase/server";

async function Confirmation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const client = await serverSupabase();
  if (!client) return <p>Le service de commande doit être configuré.</p>;
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data: order } = await client.from("orders").select("id,total_millimes")
    .eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!order) notFound();
  return <><p>Commande enregistrée sous la référence {order.id}.</p><p>À payer à la livraison {money(order.total_millimes)}</p></>;
}

export const metadata = privateMetadata("Confirmation de commande", "Consultez la confirmation de votre commande.");

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <main className="studio store-section"><h1>Confirmation de commande</h1><Suspense fallback={<p>Chargement…</p>}><Confirmation params={params} /></Suspense></main>;
}
