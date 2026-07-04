# Décisions techniques

Notes sur les points laissés ouverts par l'énoncé et les choix retenus. 

## Modèle Client : entreprise / particulier

Table `Client` unique avec un champ `type` (`COMPANY` | `INDIVIDUAL`).

Champs communs : `email`, `phone`, `notes`. Selon le type :

- `COMPANY` : `companyName`, `siret` (14 chiffres), `industry`
- `INDIVIDUAL` : `firstName`, `lastName`

Les champs requis par type sont vérifiés au niveau du DTO (`class-validator`,
`@ValidateIf`). Un `displayName` est calculé pour l'affichage.

J'ai écarté le modèle à deux tables (`Company` / `Individual` + relation polymorphe) :
à cette échelle il complique la clé étrangère des opportunités et les jointures sans
rien apporter. Le coût du single-table est que les colonnes spécifiques sont nullables
en base — l'invariant « bons champs remplis » est tenu par la validation applicative,
pas par une contrainte SQL. Acceptable ici.

## Étapes du pipeline

`NEW → QUALIFIED → PROPOSAL → NEGOTIATION → WON | LOST`.

`WON` et `LOST` sont terminaux : une opportunité close ne compte plus dans le pipeline
ouvert et n'est jamais « à problème ». Chaque étape porte une probabilité de gain,
utilisée pour la valeur pondérée :

| Étape | NEW | QUALIFIED | PROPOSAL | NEGOTIATION | WON | LOST |
|-------|-----|-----------|----------|-------------|-----|------|
| Proba | 10% | 30% | 50% | 70% | 100% | 0% |

## Opportunité « qui pose problème »

Une opportunité ouverte est à risque si l'une des conditions est vraie :

- `OVERDUE` : `expectedCloseDate` est passée.
- `STALE` : pas de mise à jour depuis plus de 30 jours (`updatedAt`).

La réponse expose `atRisk` et `riskReasons`, pour que le front affiche le motif et pas
seulement une couleur. Le seuil de 30 jours et la liste des étapes terminales sont des
constantes dans `opportunity-risk.ts`.

La règle existe à deux endroits, volontairement :

- affichage des badges : calcul en mémoire (`computeRiskReasons`), lisible et testable ;
- filtre `?atRisk=true` : même règle poussée en SQL, sinon filtrer après pagination
  fausserait le total et le nombre de pages.

Les deux s'appuient sur les mêmes constantes pour ne pas diverger.

Un point à connaître sur les dates : `expectedCloseDate` est un `DATE` (sans heure).
Prisma renvoie ces valeurs à minuit UTC et tronque les filtres de date à la date UTC.
Une borne « minuit local » faisait diverger l'affichage et le filtre d'un jour près de
la frontière (une opportunité datée de la veille s'affichait en retard mais n'était pas
retournée par le filtre). La borne est donc calculée à minuit UTC du jour courant
(`startOfDay`), et un test de régression couvre le cas.

## Récap du pipeline

`GET /opportunities/pipeline-summary` renvoie, sur les opportunités ouvertes :

| Champ | Sens |
|-------|------|
| `openCount`, `totalValue` | volume brut du pipeline ouvert |
| `weightedValue` | Σ (montant × probabilité d'étape) |
| `byStage[]` | répartition par étape (count + valeur) |
| `atRiskCount`, `atRiskValue` | part menacée |
| `wonValue` | chiffre déjà gagné, pour référence |

L'indicateur qui compte est `weightedValue`. La valeur brute est trompeuse : un lead à
100 k€ en `NEW` ne vaut pas un deal à 100 k€ en `NEGOTIATION`. Pondérer par la
probabilité d'étape donne une prévision de CA exploitable. La répartition par étape et
la part à risque complètent le tableau. L'agrégat est calculé en une passe
(`buildPipelineSummary`), et réutilise la règle de risque — pas de logique dupliquée.

## Choix transverses

- **Montants** : `Decimal(12,2)` en base (pas de float pour de l'argent), exposés en
  `number` via une couche de mapping explicite. Devise EUR implicite.
- **Pagination** : offset/limit côté serveur, réponse `{ data, meta }`. Suffisant ici ;
  un curseur serait justifié sur de gros volumes.
- **Erreurs** : filtre global unique, réponse `{ statusCode, error, message, path,
  timestamp }`. Les erreurs Prisma connues sont traduites (`P2025 → 404`, `P2002 → 409`,
  `P2003 → 400`).
- **Validation** : `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`,
  `transform`). Un payload invalide n'atteint pas le service.
- **Documentation API** : OpenAPI/Swagger sur `/api/docs`, généré depuis les DTO via le
  plugin `@nestjs/swagger` (introspection à la compilation). Le contrat suit le code, il
  n'y a rien à maintenir à la main.
- **Tests** : deux niveaux volontairement séparés. Les **unitaires** couvrent la logique
  métier pure (règle à-risque, agrégation du récap) — c'est pour ça qu'elle vit dans
  `domain/` et des fonctions pures, testables sans base ni HTTP, avec `now` injecté. Les
  **e2e** couvrent les routes réelles (pagination, récap, validation `400`) contre la
  base. Les unitaires ne testent pas les routes ; les e2e s'en chargent.
- **TypeScript strict** back et front.

## Suppression réversible

`DELETE` ne supprime pas physiquement : il passe le `status` à `INACTIVE` (enum partagé
`RecordStatus`, utilisé par `Client` et `Opportunity`). Les listes et le récap ne
montrent que les enregistrements actifs.

La raison principale côté clients : l'ancienne suppression cascadait sur toutes les
opportunités du client. On perdait l'historique de ventes sur un simple clic. Le soft
delete l'évite et reste réversible (`status → ACTIVE`).

Limite assumée : les opportunités d'un client désactivé restent visibles dans la liste
des opportunités. Le deal existe toujours ; on peut masquer si besoin, c'est une
condition de plus.

## Journal des requêtes

Un interceptor global écrit chaque requête HTTP dans la table `logs` (ip, méthode,
route, statut, user-agent, date). Écriture non bloquante : un échec de log ne fait pas
échouer la requête. Lecture via `GET /logs` (paginé).

Le front étant en Server Components, l'API est appelée côté serveur ; sans rien faire,
les logs enregistreraient le runtime Next (`node` / `::1`). Le client HTTP du front
repropage donc le `User-Agent` et le `X-Forwarded-For` de la requête d'origine, et Nest
active `trust proxy`. Les logs reflètent le visiteur réel.

## Front (Next.js App Router)

- Lecture en Server Components, fetch côté serveur (`no-store` : données toujours
  fraîches). Moins de JS client, pas de state à gérer pour l'affichage.
- Filtres et pagination portés par l'URL (`searchParams`). La barre de filtres réécrit
  l'URL, la page refetch côté serveur. La pagination est donc réellement serveur, et les
  filtres sont partageables / rechargeables.
- Mutations en Server Actions : appel API puis `revalidatePath` + `redirect`. Les erreurs
  de validation du back remontent via `useActionState` et s'affichent dans le formulaire.
- États : `loading.tsx`, `error.tsx`, `not-found.tsx`, et l'état `pending` des formulaires.

## Infra

- Prisma 7 impose un driver adapter (`@prisma/adapter-pg`). Client généré en CommonJS
  (`moduleFormat = "cjs"`) car le projet Nest est en CJS. L'URL de connexion est dans
  `prisma.config.ts`.
- Postgres via Docker pour un lancement reproductible, mappé sur l'hôte `5433` (un
  Postgres natif occupait déjà `5432`).
- API sur `3000`, front sur `3001`, CORS restreint à l'origine du front.
- Migrations versionnées. Le renommage d'enum `OpportunityStatus → RecordStatus` a été
  écrit à la main en `ALTER TYPE … RENAME` pour ne pas perdre de données (Prisma aurait
  recréé la colonne).
