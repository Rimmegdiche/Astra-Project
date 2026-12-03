# Design Capuche Personnel

Boutique Next.js App Router pour configurer des hoodies. Sans configuration Supabase, la collection de démonstration, le studio et le panier local restent utilisables. Les comptes et la création de commandes exigent un backend réel.

## Lancement local

Utiliser une version de Node.js compatible avec les dépendances verrouillées dans le projet, puis exécuter :

```bash
npm ci
npm run dev
```

Ouvrir http://localhost:3000. Si le port est occupé, utiliser par exemple `npm run dev -- --port 3012`.

## Supabase

1. Créer un projet Supabase. Copier `.env.example` vers `.env.local`, définir l’URL et la clé publique, puis relancer Next.js. L’implémentation actuelle utilise la clé publique et les sessions utilisateur. Laisser la clé de service vide. Ne jamais publier cette clé dans Git ou dans une variable préfixée par `NEXT_PUBLIC_`.
2. Appliquer les migrations de `supabase/migrations/` dans l’ordre via le SQL Editor sur une base de test. Les migrations créent les tables, les politiques RLS, le déclencheur de création du profil, les buckets Storage et la fonction de commande.
3. Charger `supabase/seed.sql` uniquement en démonstration. Pour la vente, enregistrer les vrais modèles et leurs variantes et stocks dans Supabase.
4. Dans Supabase Auth, activer la confirmation par e-mail. Configurer la Site URL et autoriser `http://localhost:3000/auth/callback` et l’URL de callback du site déployé, avec la variante de récupération `?next=/reset-password`. Pour Google, configurer le fournisseur dans Supabase et mettre `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`.
5. Créer et confirmer le premier compte via l’inscription, vérifier son UUID dans Supabase Auth, puis attribuer le rôle depuis le SQL Editor. Remplacer l’exemple par l’UUID vérifié :

```sql
update public.user_roles
set role = 'super_admin'
where user_id = '00000000-0000-0000-0000-000000000000';
```

Les buckets clients sont privés. Le premier segment de chaque chemin est l’UUID du propriétaire. Le bucket `product-images` sert les images publiquement. Les règles configurent JPEG, PNG et WebP jusqu’à 5 Mo. L’interface d’import et les URL signées restent à intégrer.

## Architecture

- `src/app` contient les routes, l’atelier, les formulaires de commande, l’espace compte et le tableau de bord administratif initial.
- `src/components` contient la navigation et le formulaire d’authentification.
- `src/lib` contient le catalogue, les prix en millimes, le panier Zustand et les clients Supabase.
- `src/proxy.ts` rafraîchit les sessions des routes privées. Les pages privées vérifient l’utilisateur côté serveur.
- `supabase/migrations` définit profils, rôles, produits, variantes, créations, commandes et lignes de commande. Les politiques RLS isolent les comptes, commandes et créations. Les rôles ne sont jamais déduits des métadonnées modifiables par le client.
- La commande à la livraison recalcule le total en base, verrouille les variantes concernées, contrôle le stock et déduplique les relances du même envoi. Le tarif de base provient du catalogue, la personnalisation coûte 10 TND par zone et la livraison 8 TND dans cette version. Le paiement en ligne reste désactivé tant qu’un prestataire et ses webhooks ne sont pas intégrés.

## Vérification et déploiement

```bash
npm ls --depth=0
npx eslint .
npx tsc --noEmit
npm audit
npm run build
```

Avant tout déploiement commercial, vérifier les flux avec deux comptes clients et un compte staff dans un projet de test. Tester la confirmation d’e-mail, le refus d’accès aux commandes d’autrui, les commandes concurrentes sur un même stock et la répétition d’une requête. Publier les conditions de vente et la politique de confidentialité de l’exploitant. Les promotions, l’éditeur enrichi, la production des fichiers d’impression et les modules de gestion avancés restent à développer.

Pour une préproduction Vercel, pousser le code sur GitHub sans `.env.local`, importer le dépôt dans Vercel, renseigner les variables publiques et configurer le callback Supabase avec l’URL de préproduction. Déployer uniquement après application et validation des migrations sur le projet Supabase correspondant.

## Référencement et mesure d’audience

1. Appliquer les migrations Supabase dans l’ordre, dont `202612030004_seo.sql`. Publier le vrai catalogue et garder le jeu de démonstration sur une base de test.
2. Configurer l’hébergement pour servir le domaine canonique en HTTPS et renvoyer une redirection permanente depuis HTTP et les domaines secondaires. Renseigner son origine HTTPS dans `NEXT_PUBLIC_SITE_URL` avant le build. Activer `SEO_INDEXING=true` sur la production publique. Garder `SEO_INDEXING=false` sur les environnements de test.
3. Dans **Administration → SEO Management**, vérifier les titres et descriptions calculés, la canonique et le statut de chaque fiche. Une image produit approuvée peut provenir de `public/images/` ou du bucket public Supabase `product-images`. Fournir son texte alternatif. Le changement de slug crée une redirection 308 et conserve les références des paniers existants.
4. Contrôler `/robots.txt` et `/sitemap.xml` sur le domaine public. Le sitemap exclut les brouillons, les redirections, les espaces privés et les pages configurées comme non indexables, hors sitemap ou canoniques vers une autre adresse. Les dates produit sont fournies lorsque la base a enregistré une modification de contenu.
5. Ajouter la propriété dans Google Search Console. Pour une propriété **Domaine**, publier l’enregistrement DNS fourni par Google. Pour une propriété **Préfixe d’URL**, utiliser, si souhaité, la méthode de la balise HTML et mettre sa valeur `content` dans `GOOGLE_SITE_VERIFICATION` avant de redéployer. Dans **Sitemaps**, soumettre `sitemap.xml` et inspecter la page d’accueil puis une fiche publiée. [Vérifier la propriété](https://support.google.com/webmasters/answer/9008080) · [Soumettre un sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
6. Configurer `BING_SITE_VERIFICATION` si la vérification Bing se fait par balise HTML, puis soumettre le sitemap dans Bing Webmaster Tools. Vérifier les fiches publiques dans le test Google des résultats enrichis après déploiement. [Bing Webmaster Tools](https://www.bing.com/webmasters/help/webmaster-support-24ab5ebf) · [Test des résultats enrichis](https://search.google.com/test/rich-results)

Pour activer GA4, renseigner `GA4_MEASUREMENT_ID` avec l’identifiant du flux Web. Le site attend un consentement explicite et envoie des consultations des routes publiques sans les paramètres d’URL. Le pied de page permet de retirer le consentement. Dans GA4, désactiver la mesure améliorée pour éviter des événements automatiques en plus des consultations envoyées par le site. Laisser l’identifiant vide jusqu’à la publication de la politique de confidentialité de l’exploitant et à la vérification du flux de consentement. [Consentement pour les balises Google](https://developers.google.com/tag-platform/security/concepts/consent-mode)
