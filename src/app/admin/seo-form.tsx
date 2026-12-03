"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { absolute, brand, type SeoSettings } from "@/lib/seo";
import { saveSeo } from "./seo-actions";

const fields = [
  ["title", "Meta Title", 120], ["description", "Meta Description", 320],
  ["keyword", "Mot-clé éditorial", 100], ["canonical", "URL canonique", 500],
  ["ogTitle", "Titre Open Graph", 120], ["ogDescription", "Description Open Graph", 320],
  ["image", "Image Open Graph", 500], ["alt", "Texte alternatif de l’image", 180],
] as const;

export function SeoForm({ target, path, slug, seo, defaults }: {
  target: string; path: string; slug?: string; seo: SeoSettings;
  defaults: { title: string; description: string };
}) {
  const [status, action, pending] = useActionState(saveSeo.bind(null, target), "");
  const [values, setValues] = useState(seo);
  const [nextSlug, setSlug] = useState(slug);
  const title = values.title?.trim() || defaults.title;
  const description = values.description?.trim() || defaults.description;
  const url = absolute(slug && nextSlug ? `/shop/${encodeURIComponent(nextSlug)}` : path);
  return <form action={action} className="settings">
    {slug && <><label className="text-field">Slug
      <input name="slug" value={nextSlug} onChange={(event) => setSlug(event.target.value)} maxLength={120} required />
      <small>Tout changement conserve l’ancienne adresse avec une redirection permanente.</small>
    </label>
      <label className="text-field">Ajouter une ancienne adresse à rediriger
        <input name="redirectSource" maxLength={120} placeholder="ancien-slug" />
        <small>Le slug saisi après /shop/ redirigera vers cette fiche.</small>
      </label>
    </>}
    <div className="store-grid">
      {fields.map(([name, label, max]) => <label key={name} className="text-field">
        {label}
        <input name={name} maxLength={max} value={values[name] || ""} onChange={(event) =>
          setValues({ ...values, [name]: event.target.value })} />
        <small>{values[name]?.length || 0} / {max}</small>
      </label>)}
    </div>
    <label><input name="noindex" type="checkbox" defaultChecked={seo.noindex} /> Demander la non-indexation</label>
    <label><input name="excludeSitemap" type="checkbox" defaultChecked={seo.excludeSitemap} /> Exclure du sitemap</label>
    <div className="store-grid">
      <div className="settings">
        <h4>Aperçu Google</h4><small>{url}</small><strong>{title} | {brand}</strong><p>{description}</p>
      </div>
      <div className="settings">
        <h4>Aperçu du partage</h4>
        <Image src={seo.image || "/social-card"} unoptimized={!seo.image} width={1200} height={630}
          sizes="(max-width: 720px) 100vw, 500px" className="product-photo" alt={seo.alt || "Carte de partage Astra Studio"} />
        <strong>{values.ogTitle || `${title} | ${brand}`}</strong><p>{values.ogDescription || description}</p>
      </div>
    </div>
    <button className="primary" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer le SEO"}</button>
    <p role="status">{status}</p>
  </form>;
}
