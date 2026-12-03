"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/catalog";
import { placeOrder } from "./actions";

const fields = [
  ["name", "Nom et prénom", "text"], ["email", "E-mail", "email"], ["phone", "Téléphone", "tel"],
  ["region", "Gouvernorat", "text"], ["city", "Ville", "text"], ["postal", "Code postal", "text"],
  ["address", "Adresse de livraison", "text"],
];

export function CheckoutForm() {
  const requestId = useRef<string | null>(null);
  const { lines, remove } = useCart();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !lines.length) return;
    requestId.current ??= crypto.randomUUID();
    setPending(true);
    setMessage("");
    try {
      const result = await placeOrder(requestId.current, Object.fromEntries(new FormData(event.currentTarget)), lines);
      if (result.id) {
        setOrder(result.id);
        lines.forEach(({ id }) => remove(id));
      } else setMessage(result.error ?? "La commande n’a pas abouti.");
    } catch {
      setMessage("La connexion a été interrompue. Réessayez pour vérifier la commande.");
    } finally {
      setPending(false);
    }
  }

  if (order) return <p role="status">Commande enregistrée. <Link href={`/order-confirmation/${order}`}>Voir la confirmation</Link></p>;
  return <form className="settings" onSubmit={submit}>
    {fields.map(([name, label, type]) =>
      <label key={name}>{label}<input required name={name} type={type} maxLength={250} /></label>)}
    <label>Instructions<input name="instructions" maxLength={250} /></label>
    <p>Paiement à la livraison · Livraison {money(8000)}</p>
    <p>Le paiement en ligne doit être configuré.</p>
    <button className="primary" disabled={pending}>{pending ? "Enregistrement…" : "Commander"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
