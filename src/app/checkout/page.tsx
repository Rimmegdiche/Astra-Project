import { privateMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { serverSupabase } from "@/lib/supabase/server";
import { CheckoutForm } from "./form";

async function CheckoutContent() {
  const client = await serverSupabase();
  if (!client) return <p>Le service de commande doit être configuré.</p>;
  const { data: { user } } = await client.auth.getUser();
  if (!user) return <Link href="/login">Connectez-vous pour commander</Link>;
  return <CheckoutForm />;
}

export const metadata = privateMetadata("Livraison et commande", "Renseignez vos coordonnées de livraison.");

export default function Checkout() {
  return <main className="studio store-section auth"><h1>Livraison et commande</h1><Suspense fallback={<p>Chargement…</p>}><CheckoutContent /></Suspense></main>;
}
