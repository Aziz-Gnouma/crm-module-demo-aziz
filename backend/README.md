# CRM Backend — NestJS + Prisma

API REST du module CRM (clients + opportunités de vente).
Choix de conception et zones grises tranchées : voir [DECISIONS.md](../DECISIONS.md).

## Stack

- **NestJS 11** — architecture modulaire (modules, services, DTO, validation)
- **Prisma 7 + PostgreSQL** — migrations versionnées, driver adapter `pg`
- **TypeScript strict** — `strict: true`, aucun `any` non justifié
- **class-validator** — validation des payloads, `ValidationPipe` global
- Gestion d'erreurs **centralisée** (un filtre global, forme JSON unique)
- **Swagger / OpenAPI** auto-généré (`/api/docs`)
- **Logging** : une ligne par requête HTTP (méthode, route, statut, durée),
  **persistée en base** (table `logs`) + log de chaque requête SQL Prisma
- **Soft delete** : la suppression désactive (`status: INACTIVE`), n'efface jamais

## Démarrage local (< 5 min)

Pré-requis : **Node 18+**, **Docker**.

```bash
# 1. Dépendances
npm install

# 2. Configuration (Postgres tourne sur le port 5433 pour éviter tout conflit)
cp .env.example .env

# 3. Base de données (Postgres via Docker)
docker compose up -d

# 4. Migration + client Prisma + données de démo
npx prisma migrate dev
npm run db:seed

# 5. API en watch mode
npm run start:dev
```

L'API écoute sur **http://localhost:3000/api**.
Documentation interactive **Swagger** : **http://localhost:3000/api/docs**.

> ℹ️ Le `docker-compose.yml` mappe l'hôte **5433** → conteneur 5432. Si vous
> préférez le port 5432 standard, ajustez `docker-compose.yml` et `DATABASE_URL`.

## Scripts utiles

| Script | Rôle |
|--------|------|
| `npm run start:dev` | API en watch mode |
| `npm run db:seed` | (Re)charge un jeu de données de démo |
| `npm run db:reset` | Reset complet de la base + migrations + seed |
| `npm test` | Tests unitaires (règle de risque, agrégation pipeline) |
| `npm run lint` | ESLint + Prettier |

## Modèle de données

- **Client** : `type` = `COMPANY` (companyName, siret, industry) ou `INDIVIDUAL`
  (firstName, lastName) — champs communs email/phone/notes.
- **Opportunity** : `title`, `amount` (Decimal), `stage`
  (`NEW → QUALIFIED → PROPOSAL → NEGOTIATION → WON | LOST`), `expectedCloseDate`,
  rattachée à un `Client`.

## API

Base : `http://localhost:3000/api`

### Opportunités

| Méthode | Route | Description |
|---------|-------|-------------|
| `POST` | `/opportunities` | Créer une opportunité |
| `GET` | `/opportunities` | Liste **filtrable + paginée** |
| `GET` | `/opportunities/pipeline-summary` | Récap agrégé du pipeline |
| `GET` | `/opportunities/:id` | Détail (avec le client) |
| `PATCH` | `/opportunities/:id` | Mise à jour partielle |
| `DELETE` | `/opportunities/:id` | Suppression (204) |

**Filtres de liste** (query params) :
`stage`, `clientType` (`COMPANY`/`INDIVIDUAL`), `clientId`, `atRisk=true`,
`page`, `pageSize`.

```bash
# Opportunités à problème, page 1
curl "http://localhost:3000/api/opportunities?atRisk=true&page=1&pageSize=20"

# Récap du pipeline
curl "http://localhost:3000/api/opportunities/pipeline-summary"
```

Chaque opportunité renvoyée porte `atRisk` + `riskReasons` (`OVERDUE` / `STALE`)
calculés par la règle métier centralisée (voir DECISIONS.md §3).

> **Soft delete** — `DELETE /opportunities/:id` ne supprime pas la ligne : il passe
> son `status` à `INACTIVE`. L'opportunité disparaît des listes et du récap mais
> reste traçable en base. Renvoie `204`.

### Clients

`POST /clients`, `GET /clients` (filtre `type`, paginé), `GET/PATCH/DELETE /clients/:id`.

### Logs (journal des requêtes)

Chaque requête HTTP est persistée dans la table `logs` (ip, méthode, route, statut,
user-agent, date) par un interceptor global.

> **IP & User-Agent réels** — le front étant en Server Components, l'API est appelée
> côté serveur (l'appelant direct serait `node`/`::1`). Le client HTTP du front
> **repropage** donc le `User-Agent` et le `X-Forwarded-For` de la requête navigateur
> d'origine ; côté Nest, `trust proxy` est activé pour lire l'IP réelle. Les logs
> reflètent ainsi le vrai visiteur, pas le runtime Next.

| Méthode | Route | Description |
|---------|-------|-------------|
| `GET` | `/logs` | Journal des requêtes, paginé (le plus récent d'abord) |

```bash
curl "http://localhost:3000/api/logs?page=1&pageSize=20"
```

## Réponses & erreurs

- **Liste** : `{ data: T[], meta: { page, pageSize, total, totalPages } }`
- **Erreur** (forme unique) :
  `{ statusCode, error, message, path, timestamp }`
  — validation → `400` (liste de messages), introuvable → `404`,
  référence FK invalide → `400`, doublon → `409`.

## Tests

Deux niveaux, avec des rôles distincts.

### Tests unitaires — logique métier pure

```bash
npm test
```

Testent les fonctions de domaine **sans HTTP ni base** (rapides, déterministes via
injection de `now`) :
- règle « à risque » (`OVERDUE`, `STALE`, étapes terminales exclues, frontière de jour) ;
- agrégation du récap pipeline (valeur pondérée, répartition par étape, part à-risque).

### Tests e2e — les routes

```bash
npm run test:e2e   # nécessite Postgres lancé + npm run db:seed
```

Exercent les **vraies routes** HTTP contre la base (pipe de validation + filtre
d'erreurs + enveloppe de pagination réels) :
- `GET /opportunities` → enveloppe `{ data, meta }` paginée ;
- `GET /opportunities/pipeline-summary` → indicateurs + 6 étapes ;
- `POST /opportunities` invalide → `400` avec la liste des messages.
