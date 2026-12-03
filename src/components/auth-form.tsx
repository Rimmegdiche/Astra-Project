"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { supabaseConfig } from "@/lib/supabase/config";

const email = z.email("Adresse e-mail invalide.");
const password = z.string().min(10, "Utilisez au moins 10 caractères.").max(72);
type Mode = "login" | "signup" | "forgot-password" | "reset-password";
type Fields = { email: string; password: string; confirm: string; firstName: string; lastName: string; phone: string; terms: boolean };
const titles = { login: "Connexion", signup: "Créer un compte", "forgot-password": "Mot de passe oublié", "reset-password": "Nouveau mot de passe" };

export function AuthForm({ mode }: { mode: Mode }) {
  const config = supabaseConfig();
  const router = useRouter();
  const { register, handleSubmit, control, formState } = useForm<Fields>();
  const typedPassword = useWatch({ control, name: "password", defaultValue: "" });
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const signup = mode === "signup";
  const reset = mode === "reset-password";
  const forgot = mode === "forgot-password";

  async function loginWithGoogle() {
    if (!config) return;
    const client = createBrowserClient(config.url, config.key);
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: new URL("/auth/callback", window.location.origin).href },
      });
      if (error) setMessage("La connexion avec Google a échoué.");
    } catch {
      setMessage("Le service de connexion est momentanément inaccessible.");
    }
  }

  async function submit(fields: Fields) {
    if (!config) return;
    setMessage("");
    const address = fields.email?.trim();
    const check = reset ? password.safeParse(fields.password) : email.safeParse(address);
    if (!check.success) return setMessage(check.error.issues[0].message);
    if (signup || reset) {
      const validPassword = password.safeParse(fields.password);
      if (!validPassword.success) return setMessage(validPassword.error.issues[0].message);
      if (fields.password !== fields.confirm) return setMessage("Les deux mots de passe doivent être identiques.");
    }
    const supabase = createBrowserClient(config.url, config.key);
    const callback = new URL("/auth/callback", window.location.origin);
    try {
      if (signup) {
        const profile = z.object({
          firstName: z.string().trim().min(1).max(100),
          lastName: z.string().trim().min(1).max(100),
          phone: z.string().transform((value) => value.replace(/[\s().-]/g, "")).pipe(z.string().regex(/^\+?\d{8,15}$/)),
          terms: z.literal(true),
        }).safeParse(fields);
        if (!profile.success) return setMessage("Vérifiez le nom, le prénom, le téléphone et l’acceptation des conditions.");
        const { data, error } = await supabase.auth.signUp({ email: address, password: fields.password,
          options: { emailRedirectTo: callback.href, data: {
            first_name: profile.data.firstName, last_name: profile.data.lastName, phone: profile.data.phone,
          } } });
        if (error) {
          const errors: Record<string, string> = {
            signup_disabled: "Les inscriptions sont désactivées dans Supabase Auth.",
            email_address_not_authorized: "Cette adresse est refusée par le service d’envoi configuré dans Supabase.",
            over_email_send_rate_limit: "Trop d’e-mails ont été demandés. Patientez avant de réessayer.",
            weak_password: "Choisissez un mot de passe plus robuste.",
            unexpected_failure: "Le serveur n’a pas pu créer le compte. Vérifiez les migrations et les journaux Supabase Auth.",
          };
          return setMessage(errors[error.code ?? ""] ?? "L’inscription n’a pas abouti. Vérifiez la configuration Supabase Auth.");
        }
        if (data.session) {
          router.replace("/account");
          router.refresh();
          return;
        }
        setMessage("Si cette adresse peut être inscrite, un lien de confirmation vous sera envoyé.");
      } else if (forgot) {
        callback.searchParams.set("next", "/reset-password");
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: callback.href });
        if (error && error.status !== 400) return setMessage("La demande est momentanément indisponible. Réessayez plus tard.");
        setMessage("Si un compte correspond, vous recevrez un lien de réinitialisation.");
      } else if (reset) {
        const { error } = await supabase.auth.updateUser({ password: fields.password });
        if (error) return setMessage("Impossible de modifier le mot de passe. Vérifiez votre lien ou votre session.");
        router.replace("/account");
        router.refresh();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password: fields.password });
        if (error) return setMessage("Connexion impossible. Vérifiez vos identifiants et la confirmation de votre adresse.");
        router.replace("/account");
        router.refresh();
      }
    } catch {
      setMessage("Le service de connexion est momentanément inaccessible.");
    }
  }

  return <main className="studio store-section auth">
    <h1>{titles[mode]}</h1>
    {config ? <form className="settings" onSubmit={handleSubmit(submit)}>
      {signup && <>
        <label>Prénom<input {...register("firstName")} autoComplete="given-name" required /></label>
        <label>Nom<input {...register("lastName")} autoComplete="family-name" required /></label>
        <label>Téléphone<input {...register("phone")} type="tel" autoComplete="tel" required /></label>
      </>}
      {!reset && <label>E-mail<input {...register("email")} type="email" autoComplete="email" required /></label>}
      {!forgot && <>
        <label>Mot de passe<input {...register("password")} type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>
        <button type="button" onClick={() => setShow(!show)}>{show ? "Masquer" : "Afficher"} le mot de passe</button>
      </>}
      {(signup || reset) && <>
        <small>{typedPassword.length >= 10 ? "Longueur minimale atteinte" : "10 caractères minimum"}</small>
        <label>Confirmer le mot de passe<input {...register("confirm")} type="password" autoComplete="new-password" required /></label>
      </>}
      {signup && <label><input type="checkbox" {...register("terms")} required /> J’accepte les <Link href="/terms">conditions générales</Link>.</label>}
      <button type="submit" className="primary" disabled={formState.isSubmitting}>{formState.isSubmitting ? "En cours…" : titles[mode]}</button>
      {mode === "login" && process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true" &&
        <button type="button" className="reset" onClick={loginWithGoogle}>Continuer avec Google</button>}
      {message && <p role="status">{message}</p>}
    </form> : <p>Le service de comptes est indisponible. Renseignez l’URL du projet et la clé publique Supabase dans .env.local, puis redémarrez Next.js.</p>}
    <div className="actions"><Link href="/login">Connexion</Link><Link href="/signup">Inscription</Link><Link href="/forgot-password">Mot de passe oublié</Link></div>
  </main>;
}
