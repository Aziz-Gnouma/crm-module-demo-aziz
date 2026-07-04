# CRM — Suivi commercial

Module de CRM pour le suivi commercial d'une équipe interne : gestion des clients et
suivi des opportunités de vente (pipeline, prévision pondérée, détection des affaires à
problème).

Les hypothèses et arbitrages sont détaillés dans [DECISIONS.md](./DECISIONS.md).

## Structure

```
.
├── backend/    API REST — NestJS + Prisma + PostgreSQL
├── front/      Interface — Next.js (App Router) + React + TypeScript
└── DECISIONS.md
```

## Démarrage local (< 5 min)

Pré-requis : **Node 18+**, **Docker**.

### 1. Backend (API sur http://localhost:3000/api)

```bash
cd backend
npm install
cp .env.example .env
docker compose up -d          # Postgres (port hôte 5433)
npx prisma migrate deploy     # applique les migrations
npm run db:seed               # données de démo
npm run start:dev
```

Documentation Swagger : http://localhost:3000/api/docs

### 2. Frontend (UI sur http://localhost:3001)

```bash
cd front
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir http://localhost:3001.

## Périmètre

**Backend** — schéma Prisma (clients entreprise/particulier, opportunités), CRUD REST
des opportunités (DTO, validation, codes HTTP cohérents), liste filtrée + paginée côté
serveur, endpoint d'agrégation du pipeline, gestion d'erreurs centralisée, soft delete,
journal des requêtes, documentation OpenAPI.

**Frontend** — liste des opportunités avec filtres et mise en avant des affaires à
problème, vue détail (opportunité + client), formulaire de création/édition avec
validation, états de chargement et d'erreur.

## Détails

Chaque projet a son propre README :
- [backend/README.md](./backend/README.md)
- [front/README.md](./front/README.md)
