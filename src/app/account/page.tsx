import { privateMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { serverSupabase } from "@/lib/supabase/server";

async function AccountContent() {
  const supabase = await serverSupabase();
  if (!supabase) return <p>Le service de comptes doit être configuré.</p>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();

  async function signOut() {
    "use server";
    const client = await serverSupabase(true);
    if (client) await client.auth.signOut();
    redirect("/login");
  }

  return <>
    <p>{user.email}</p>
    <div className="actions">
      <Link href="/reset-password">Modifier le mot de passe</Link>
      <Link href="/account/orders">Mes commandes</Link>
      {role && ["admin", "super_admin"].includes(role.role) && <Link href="/admin">Administration</Link>}
      <form action={signOut}><button className="primary">Se déconnecter</button></form>
    </div>
  </>;
}

export const metadata = privateMetadata("Mon compte", "Accédez à votre compte Astra Studio.");

export default function Account() {
  return <main className="studio store-section"><h1>Mon compte</h1><Suspense fallback={<p>Chargement du compte…</p>}><AccountContent /></Suspense></main>;
}
