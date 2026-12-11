# Advance Suite API

Node + Express + TypeScript + Sequelize 6 + PostgreSQL. Serves the storefront under `/api` and uploaded images under `/uploads`.

## Setup

```bash
cd server
npm install
cp .env.example .env        # then set DB_* and COOKIE_SECRET
npm run db:migrate          # create the tables
npm run db:seed:demo        # categories + settings + the demo catalogue (renders demo images the first time)
npm run dev                 # http://localhost:5000/api/health
```

`COOKIE_SECRET` must be at least 32 characters:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Scripts

| Script                       | What it does                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `dev`                        | Runs `src/main.ts` with `tsx watch`                                                      |
| `build` / `start`            | Compiles to `dist/` with `tsc` + `tsc-alias`, then runs it                               |
| `typecheck`                  | Type-checks `src` and `test`                                                             |
| `lint`                       | ESLint with `typescript-eslint`                                                          |
| `db:migrate` / `db:rollback` | Runs or undoes migrations in `src/migrations` (Umzug, tracked in `schema_migrations`)    |
| `db:seed`                    | Base seed only: categories and shop settings. Adds what is missing, never overwrites     |
| `db:seed:demo`               | Base seed plus demo catalogue. Skips the demo part if products already exist             |
| `db:reset`                   | Drops the schema, migrates and seeds base + demo. Refuses production and non-local hosts |
| `test` / `test:unit`         | Unit tests, no database                                                                  |
| `test:api`                   | API tests against a real database (see below)                                            |

## Tests

- `test/unit` needs nothing but `npm install`.
- `test/api` wipes and re-seeds its database, so it only runs when `DB_NAME` ends in `_test` and `DB_HOST` is `localhost` or `127.0.0.1` (or listed in `TEST_DB_HOST_ALLOW`). CI runs it against a throwaway Postgres. Locally:

  ```bash
  DB_NAME=advance_suite_test DB_USER=postgres DB_PASSWORD=... npm run test:api
  ```

## Endpoints

All under `/api`. Lists take `?page&limit`; the full contract is in `PHASE1_PLAN.md` §3.

| Method     | Path                                                  | Notes                                                                                                                                                         |
| ---------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET        | `/health`                                             | Also served outside `/api`, at `/health`                                                                                                                      |
| GET        | `/products`                                           | Filters `category size color` (comma lists), `collection fabric fit minPrice maxPrice inStock isNew q`; `sort` = `newest price_asc price_desc rating popular` |
| GET        | `/products/facets`                                    | Same filters; each group is counted without its own selection                                                                                                 |
| GET        | `/products/:slug`                                     | 404 unless the product is active                                                                                                                              |
| GET        | `/products/:slug/related`                             | `?limit` (default 8, max 12)                                                                                                                                  |
| GET        | `/products/:slug/complete-the-look`                   | One piece each from trousers, waistcoats, shirts and accessories, closest in colour                                                                           |
| GET · POST | `/products/:slug/reviews`                             | GET: approved only, `?rating&sort=newest\|highest\|lowest`. POST: 10 per 15 min per IP                                                                        |
| GET        | `/categories` · `/collections` · `/collections/:slug` | With live product counts                                                                                                                                      |
| GET        | `/fabrics` · `/fabrics/:slug`                         | `?weave&season&composition&minWeight&maxWeight`; `meta.options` lists weaves and seasons                                                                      |
| GET        | `/search/suggest`                                     | `?q` (2+ characters); full-text first, fuzzy title match only when nothing matches                                                                            |
| GET        | `/settings/public`                                    | Currency, free-shipping threshold, shipping rates, announcements                                                                                              |
| GET        | `/sitemap.xml`                                        | Links use `FRONTEND_URL`                                                                                                                                      |

Stock is never published as a number: variants and cards carry `in_stock`, `low_stock` or `sold_out`, and `stockLeft` only when 3 or fewer remain.

## Layout

```
src/
  main.ts              connect, optional migrate + seed, listen
  libs/                config (validated env), db (connection, migrator, test guard), logger, mail, server (app), storage
  middlewares/         error, guest token, rate limit, method override, auth (Phase 2 stub)
  migrations/          0001_init.ts and later
  models/              one *.mod.ts per table; relations in index.ts
  modules/<area>/      controllers/ (HTTP only) + services/ (logic and DB access)
  routers/             one *.routes.ts per area, mounted at /api in root.routes.ts
  seeders/             base.seed.ts, demo.seed.ts, demo-data/, images.ts
  utils/               db/paginate, server/response, shared/{app-errors,constants,format,money,order-number}, validation/validate
```

## Conventions

- Responses: `{ success: true, message, data, meta? }`; errors: `{ success: false, message, errors?, details? }`.
- Lists: `?page&limit` (default 24, max 60), with `meta: { page, limit, total, totalPages }`.
- Money is integer cents in the database and the API.
- Constants shared with the client live in `src/utils/shared/constants.ts`; `test/unit/constants-drift.test.ts` fails if `client/src/utils/constants.js` differs.
- Demo images are drawn from SVG by `seeders/images.ts` and cached under `public/uploads/seed/v1`. Set `SEED_IMAGES=false` to skip rendering.
