# CRM Frontend — Next.js (App Router)

Interface de suivi commercial : liste des opportunités, filtres, mise en avant des
deals « à problème », détail, création/édition.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript strict**
- **Tailwind CSS 4**
- **Server Components** pour la lecture (fetch côté serveur de l'API NestJS)
- **Server Actions** pour les mutations (création / édition / suppression)

## Démarrage local (< 5 min)

Pré-requis : **le backend doit tourner** (voir `../backend`, API sur `:3000`).

```bash
# 1. Dépendances
npm install

# 2. Configuration (URL de l'API)
cp .env.example .env.local

# 3. Lancement (port 3001 pour ne pas entrer en conflit avec l'API sur 3000)
npm run dev
```

Ouvrir **http://localhost:3001** → redirection vers `/opportunities`.

## Architecture

```
app/
  layout.tsx                     en-tête + shell
  page.tsx                       redirige vers /opportunities
  opportunities/
    page.tsx                     liste (Server Component) : filtres + pagination serveur
    loading.tsx / error.tsx      états de chargement / erreur (route-level)
    actions.ts                   Server Actions (create / update / delete)
    new/page.tsx                 formulaire de création
    [id]/
      page.tsx                   détail opportunité + client
      loading.tsx / error.tsx / not-found.tsx
      edit/page.tsx              formulaire d'édition
components/
  ui/                            design system (Badge, Card)
  opportunities/                 PipelineSummary, Filters, Table, Pagination, Form…
  clients/                       ClientCard
lib/
  api/                           client HTTP typé + fonctions par ressource
  types.ts  domain.ts  format.ts  forms.ts  cn.ts
```

### Choix clés

- **Filtres & pagination = URL search params.** La barre de filtres (Client
  Component) réécrit l'URL ; la page (Server Component) relit `searchParams` et
  refetch les données filtrées/paginées **côté serveur**. Filtres partageables,
  rechargement fidèle, pagination réellement serveur.
- **Mutations via Server Actions.** Création/édition/suppression appellent l'API,
  puis `revalidatePath` + `redirect`. Les erreurs de validation du backend
  remontent via `useActionState` et s'affichent dans le formulaire.
- **États gérés partout.** `loading.tsx` (skeletons), `error.tsx` (boundary +
  retry), `not-found.tsx`, plus l'état `pending` des formulaires.
- **Mise en avant « à problème ».** Les opportunités à risque sont surlignées
  dans la liste avec le motif (En retard / Stagnante), calculé par le backend.

## Scripts

| Script | Rôle |
|--------|------|
| `npm run dev` | Serveur de dev (port 3001) |
| `npm run build` / `npm start` | Build de production / serveur |
| `npm run typecheck` | Vérification TypeScript stricte |
| `npm run lint` | ESLint |
