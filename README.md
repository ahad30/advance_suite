# Advance Suite

A storefront for tailored clothing: jackets, suits, trousers, waistcoats, shirts and accessories, with made-to-measure requests and bulk orders.

| Part                          | Stack                                                                                                                       |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [`server/`](server/README.md) | Node, Express, TypeScript, Sequelize 6, PostgreSQL, Zod, pino, Vitest + Supertest                                           |
| `client/`                     | React 18 (JSX), Vite, Redux Toolkit + RTK Query, Tailwind CSS, React Router 6, react-helmet-async, Vitest + Testing Library |

Phase 1 is the public storefront with a guest cart (no accounts yet). Accounts arrive in Phase 2 and the admin dashboard in Phase 3.

## Run it locally

Needs Node 22+ and PostgreSQL 14+.

```bash
npm install                  # root: Prettier, Husky, lint-staged (sets up the pre-commit hook)

cd server
npm install
cp .env.example .env         # set DB_* and COOKIE_SECRET
npm run db:migrate
npm run db:seed:demo
npm run dev                  # http://localhost:5000/api/health

cd ../client
npm install
cp .env.example .env
npm run dev                  # http://localhost:5173 (proxies /api and /uploads to :5000)
```

## Run it with Docker

```bash
docker compose up --build    # storefront on http://localhost:8080, Postgres on localhost:5433
```

The server migrates and seeds the demo catalogue on its first start. Set `SEED_DEMO=false` to start empty, and set your own `COOKIE_SECRET` and `DB_PASSWORD` for anything beyond a local try-out.

## Checks

|            | Server                                                                      | Client                                        |
| ---------- | --------------------------------------------------------------------------- | --------------------------------------------- |
| Types      | `npm run typecheck`                                                         | checked in the editor through `jsconfig.json` |
| Lint       | `npm run lint`                                                              | `npm run lint`                                |
| Unit tests | `npm run test:unit`                                                         | `npm test`                                    |
| API tests  | `npm run test:api` (needs a local `*_test` database, see the server README) |                                               |
| Build      | `npm run build`                                                             | `npm run build`                               |

From the root, `npm run format` runs Prettier on everything. The pre-commit hook formats and lints staged files. CI (`.github/workflows/test.yml`) runs all of the above on every push and pull request.

## Conventions

- Commits follow [Conventional Commits](https://www.conventionalcommits.org) (`feat(catalog): …`, `fix(cart): …`).
- Interactive elements carry `data-testid` attributes for end-to-end tests.
- Money is stored and sent as integer cents.
- Demo content (products, images, journal posts) is generated and original. Do not add photos or text copied from other sites.
