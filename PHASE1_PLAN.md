# Advance Suite: Phase 1 plan (for approval)

Nothing has been created yet. This is step 1 of the brief: the folder tree, ERD, API contract, route map, design tokens and milestone plan. Section 0 lists what checking the brief against `Warehouse_Management` turned up, because a few of the brief's premises are wrong.

---

## 0. Checked against the real warehouse project

Warehouse project read at `C:\Users\mohim\OneDrive\Desktop\Web Development\Warehouse_Management` (origin `ahad30/warehouse-management-pern`, 2 commits). `ahad30/advance_suite` exists, is **public**, and is empty.

### 0.1 Where the brief describes the warehouse incorrectly

| Brief says                                                                                                                                               | Warehouse actually has                                                                                                                                                                                          | Plan                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Envelope `{ success, message, data, meta }`                                                                                                              | Laravel-compatible `{ status, message, data }` and errors `{ status: false, message, errors }` (`server/src/utils/shared/app-errors.ts`, `utils/server/response.ts`), kept so the ported React app kept working | **Decision D1.** Recommend the brief's envelope: this is a new API with no Laravel client to stay compatible with                                                              |
| `utils/paginator` with `meta.page/limit/total/totalPages`                                                                                                | `utils/db/paginate.ts` returns Laravel's `LengthAwarePaginator` JSON (`current_page`, `last_page`, `links[]`…)                                                                                                  | Keep the file and the `pageRequestFrom` / `paginate()` shape, but return the brief's `meta` (follows D1)                                                                       |
| `utils/responses`, `utils/errors`, `utils/validation`                                                                                                    | `utils/server/response.ts`, `utils/shared/app-errors.ts`, `utils/validation/validate.ts`, `utils/shared/format.ts`, `utils/types/roles.ts`                                                                      | **Decision D2.** Recommend the warehouse paths (the brief says the warehouse wins on patterns)                                                                                 |
| `features/api/baseApi.js`, lowercase feature folders                                                                                                     | `features/API/apiSlice.jsx`, PascalCase folders (`features/Category/categoryApi.jsx`), and `.jsx` even for files with no JSX                                                                                    | D2 again. Recommend `features/API/apiSlice.js` and PascalCase area folders. Use `.js` for files with no JSX, which the brief's own tree also uses (`store.js`, `constants.js`) |
| Prettier, Husky, lint-staged, typescript-eslint, `jsx-a11y`, hpp, express-rate-limit, compression, client tests, `jsconfig.json` "as the warehouse does" | **None of these exist in the warehouse.** Its server has no ESLint at all; its client uses ESLint 8 without `jsx-a11y` and has no tests                                                                         | Set them up fresh. They can't "match" something that isn't there                                                                                                               |
| CI "builds both apps, as the warehouse does"                                                                                                             | `test.yml` only typechecks, builds and tests the **server**                                                                                                                                                     | Add a client job (lint, build, Vitest) next to the server job                                                                                                                  |
| Integer or UUID ids (not stated)                                                                                                                         | `BIGINT` auto-increment ids and snake_case attributes (`category_name`), again for Laravel JSON                                                                                                                 | UUIDs as the brief says. Attributes are camelCase in TS and JSON, mapped to snake_case columns with `underscored: true`                                                        |
| `types/express.d.ts` with `user` later                                                                                                                   | Already has `user?` and `token?`                                                                                                                                                                                | Phase 1 adds `guestToken: string`; Phase 2 adds `user?`                                                                                                                        |

What the plan **does** copy from the warehouse:

- **Folder layout:** `libs/{configs,db,logger,mail,server,storage}`.
- **Naming:**
  - files: `*.mod.ts`, `*.serv.ts`, `*.ctrl.ts`, `*.routes.ts`, `*.middleware.ts`
  - service objects: `XxxServ = { list, show, … }`
  - controller objects: `XxxCtrl = {…}`, gathered in `root.ctrl.ts`
  - mappers: `xxxResource()`
- **Database:** the Umzug migrator storing names without the extension; the `_test` + localhost test guard; the `tsx` dev / `tsc + tsc-alias` build; path aliases `@libs @configs @models @modules @middlewares @routers @utils`.
- **Tests:** Vitest projects `unit` / `api` with `globalSetup` wiping and seeding the test DB.
- **Runtime:** `express-async-errors`, pino with redaction, and `storage.ts`'s path-escape guard.
- **Formatting:** tab indentation and the comment style (single-line `//?`, `//!`, `//*`).

### 0.2 Warehouse habits I will not copy

- `client/.env` and `client/dist/` are committed in the warehouse. Here, `.env` and `dist/` go in `.gitignore`.
- `client/Dockerfile` runs `node:16` + `npm run dev`. Here it is a multi-stage build served by nginx.
- `.github/workflows/client.yml` deploys over FTP with `maverage/FTP-Deploy-Action@v4.3.5` and passes it your FTP secrets. The widely used action is `SamKirkland/FTP-Deploy-Action`. **Check that `maverage` is a fork you trust.** I'm not touching the warehouse project, so this is only a flag.
- UI kits (material-tailwind, daisyui, flowbite, sweetalert2): replaced by Tailwind tokens + Radix, as the brief says.

### 0.3 Concerns (raised once; if you reaffirm, I build it as briefed)

1. **Positioning.** advancesuits.com has moved toward B2B bulk orders. Only its `/products` and older pages are retail and made-to-measure. This brief builds the retail and made-to-measure store, with Bulk Orders as one page. That matches `/products`, so I'll build it as briefed.
2. **Name and assets.** "Advance Suite" is one letter off a real company, and the repo is public. Seed content, product names, copy and images will be **original**. I won't copy their photos, partner logos, address or phone number.
3. **SEO on a Vite SPA.** `react-helmet-async` sets per-page meta for Google, which runs JavaScript, so Lighthouse SEO ≥ 90 is achievable. **Link previews** on WhatsApp, Facebook and LinkedIn don't run JavaScript, so every shared product link would show the site-wide OG tags.
   - Recommendation: add a small server route in milestone (h) that serves `index.html` with that product's OG tags injected for `/products/:slug` and `/journal/:slug`.
   - The brief asks for the sitemap to be generated from the API, so I serve `sitemap.xml` from the API at `/api/sitemap.xml`. The client's `public/robots.txt` points to it.
4. **Guest cookie across origins.** An httpOnly guest cookie only reaches the API if the browser treats them as the same site. In dev, Vite proxies `/api` and `/uploads` to `:5000`, so the cookie just works. In production, serve the API from the same site (e.g. `api.yourdomain.com`), or the cookie needs `SameSite=None; Secure`. Config handles both.

### 0.4 Decisions for you

- **D1. Response envelope.** Brief's `{ success, message, data, meta }` (recommended), or the warehouse's Laravel shape.
- **D2. Names where the brief's tree and the warehouse differ.** Warehouse names (recommended, per the brief's own rule): `utils/server/response.ts`, `features/API/apiSlice.js`, PascalCase feature folders. Or the brief's tree literally: `utils/responses`, `features/api/baseApi.js`, lowercase folders.
- **D3. Product images for the seed.** 48 products × 3–5 images is about 200 images.
  - **(a) Recommended:** generate them locally at seed time with `sharp` as WebP with blur placeholders: tonal fabric-texture art with garment silhouettes. Offline, no licensing questions, and deterministic in CI.
  - **(b)** Download real, freely licensed photos (Unsplash/Pexels) into `public/uploads`. Looks far better, but needs your OK for each download batch and per-photo license tracking.
  - **(c)** Hotlink remote photo URLs. Not recommended: it breaks offline, CSP, and Lighthouse.
  - The storage interface means real photography can replace either option later.
- **D4. Where the project lives.** `C:\Users\mohim\OneDrive\Desktop\Web Development\advance_suite` next to the warehouse (recommended), with `git init` + `origin = ahad30/advance_suite`.
  - Nothing gets pushed without asking each time.
  - Note: OneDrive will try to sync `node_modules`. If that's a problem for you, a non-OneDrive folder is the alternative.

Assumptions (no answer needed unless you disagree):

- **Money and currency:** USD, integer cents. Tax is a flat setting (default 0), and free shipping starts at $300.
- **Runtime and frameworks:**
  - Node 24 (you have v24.18), Express 4 + `express-async-errors`, Sequelize 6, Zod 4.
  - Client: Vite 6, React 18.3, RTK 2, React Router 6.
- **Database:** Postgres 18. A local service is running; API tests use a separate `advance_suite_test` DB, and I'll ask before each connection.
- **Facet counts** are "disjunctive": each facet's counts ignore that facet's own filter, so picking Navy still shows how many Grey items exist.
- **Stock** is decremented at order placement with `SELECT … FOR UPDATE`, rows locked in variant-id order to avoid deadlocks. There is no hold while items sit in a cart. Cancelling an order (Phase 3 admin) restores stock.
- **Constants drift test:** the server test imports `client/src/utils/constants.js`, which needs `allowJs` in `tsconfig.test.json` only. The production build is unaffected.

---

## 1. Folder tree

Names follow D2 = warehouse. Items marked † are Phase 2/3 placeholders: an empty folder with a `.gitkeep`, or a stub that does nothing yet.

```
advance_suite/
├── .github/workflows/test.yml          server: typecheck, build, unit, api (postgres:18 service) · client: lint, build, vitest
├── .husky/pre-commit                   lint-staged
├── .editorconfig · .prettierrc · .prettierignore · .gitignore
├── package.json                        root: husky + lint-staged + prettier only (no workspaces)
├── docker-compose.yaml                 db (postgres:18) + server + client(nginx)
├── README.md
├── client/
│   ├── public/                         favicon.svg, robots.txt, og-default.jpg
│   ├── src/
│   │   ├── app/                        store.js, persist.js (localStorage middleware for cart/wishlist ids + recently viewed)
│   │   ├── assets/                     fonts (self-hosted Cormorant Garamond + Inter, woff2), logo.svg
│   │   ├── components/                 Button, IconButton, Input, Select, Checkbox, RadioGroup, RangeSlider, Badge,
│   │   │                               Skeleton, Toast, Paginator, Modal, Drawer, Accordion, Tabs, Tooltip, Rating,
│   │   │                               PriceTag, ProductCard, ProductGrid, QuickView, QuickAdd, ColorSwatch,
│   │   │                               SizeSelector, Breadcrumbs, EmptyState, ResponsiveImage, Carousel, SectionHeading
│   │   ├── Dashboard/                  † .gitkeep
│   │   ├── features/
│   │   │   ├── API/apiSlice.js         createApi, fetchBaseQuery(credentials: 'include'), tagTypes
│   │   │   ├── Product/  Catalog/  Cart/  Wishlist/  Search/
│   │   │   ├── Order/  Review/  MadeToMeasure/  BulkOrder/  Content/
│   │   │   └── UI/                     uiSlice.js, recentlyViewedSlice.js
│   │   ├── Hooks/                      useDebounce, useUrlFilters, useScrollDirection, useMediaQuery,
│   │   │                               useHotkey, useLockBodyScroll, useLocalStorageState
│   │   ├── layouts/
│   │   │   ├── Main/MainLayout.jsx
│   │   │   ├── Checkout/CheckoutLayout.jsx
│   │   │   └── Content/ContentLayout.jsx
│   │   ├── pages/                      one folder per page (Home/, Shop/, ProductDetail/, …) with its sections inside
│   │   ├── routes/                     routes.jsx (lazy), guards/RequireAuth.jsx † (passes through in Phase 1)
│   │   ├── Shared/                     Navbar/ (MegaMenu), Footer/, AnnouncementBar/, SearchOverlay/, CartDrawer/,
│   │   │                               CookieConsent/, BackToTop/, ErrorPage/ (404 + 500)
│   │   ├── utils/                      constants.js, formatters.js, helpers.js, seo.js (JSON-LD builders)
│   │   ├── test/setup.js               RTL + jsdom setup
│   │   └── App.jsx · main.jsx · App.css · index.css
│   ├── .env.example · .eslintrc.cjs · Dockerfile · nginx.conf · jsconfig.json
│   └── vite.config.js · vitest.config.js · tailwind.config.js · postcss.config.js · package.json
└── server/
    ├── public/uploads/.gitkeep · public/storage/.gitkeep
    ├── src/
    │   ├── main.ts
    │   ├── libs/
    │   │   ├── configs/config.ts       Zod-validated env, fails fast on anything missing
    │   │   ├── db/                     connection.ts, migrator.ts, test-guard.ts
    │   │   ├── logger/index.ts         pino + pino-http, redacts cookie/email/phone
    │   │   ├── mail/mailer.ts          nodemailer; no-op logger transport when MAIL_HOST is empty
    │   │   ├── server/app.ts           helmet, cors allow-list (credentials), hpp, compression, rate limits, cookie-parser,
    │   │   │                           guestToken, static /uploads, routers, 404, errors
    │   │   └── storage/storage.ts      StorageDriver interface + LocalStorageDriver (S3/Cloudinary later)
    │   ├── middlewares/                guest-token, upload, validate, rate-limit, method-override, error,
    │   │                               auth.middleware.ts † (optionalAuth no-op, requireRole throws 501)
    │   ├── migrations/0001_init.ts     all tables, enums, indexes, pg_trgm, search trigger
    │   ├── models/                     *.mod.ts per table, attributes.ts, index.ts (relations + exports)
    │   ├── modules/
    │   │   ├── catalog/                category, collection, fabric (controllers/ + services/)
    │   │   ├── products/               product, facet, search (suggest)
    │   │   ├── reviews/  cart/  wishlist/
    │   │   ├── orders/                 order.serv, coupon.serv, tracking, payments/{payment.ts, cod.ts, stripe.stub.ts, sslcommerz.stub.ts}
    │   │   ├── made-to-measure/  bulk-orders/
    │   │   ├── content/                journal, newsletter, contact, sitemap
    │   │   ├── shared/                 images.ts, params.ts, query.ts (list-query → Sequelize where/order)
    │   │   └── root.ctrl.ts
    │   ├── routers/                    root.routes.ts + catalog, products, reviews, cart, wishlist, orders,
    │   │                               mtm, bulk-orders, content routes
    │   ├── scripts/                    migrate.ts, seed.ts, reset.ts
    │   ├── seeders/                    base.seed.ts, demo.seed.ts, demo-data/ (product + fabric definitions), images.ts (D3a)
    │   ├── types/express.d.ts
    │   └── utils/
    │       ├── db/paginate.ts
    │       ├── server/response.ts
    │       ├── shared/{app-errors.ts, format.ts, constants.ts, order-number.ts, money.ts}
    │       ├── types/roles.ts †
    │       └── validation/validate.ts
    ├── test/
    │   ├── unit/                       paginate, query parsing, money, order-number, coupon rules, facets builder, constants-drift
    │   ├── api/                        one file per router + helpers.ts
    │   └── setup/global-api.ts
    └── .env.example · .eslintrc.cjs · Dockerfile · package.json · tsconfig.json · tsconfig.test.json · vitest.config.mts · README.md
```

npm scripts (server): `dev`, `build`, `start`, `typecheck`, `lint`, `db:migrate`, `db:rollback`, `db:seed` (base only), `db:seed:demo`, `db:reset` (refuses to run unless `NODE_ENV` is development or test), `test`, `test:unit`, `test:api`.

---

## 2. ERD

All ids are UUIDs and every table has `created_at` and `updated_at`. Catalog tables (categories, collections, fabrics, products, product_images, product_variants, journal_posts) also have `deleted_at` (paranoid). Money columns are `INTEGER` cents.

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : contains
    FABRIC ||--o{ PRODUCT : "made from"
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ PRODUCT_VARIANT : "sold as"
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT }o--o{ COLLECTION : "via PRODUCT_COLLECTION"
    CART ||--o{ CART_ITEM : holds
    PRODUCT_VARIANT ||--o{ CART_ITEM : "added as"
    WISHLIST ||--o{ WISHLIST_ITEM : holds
    PRODUCT ||--o{ WISHLIST_ITEM : "saved as"
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT_VARIANT ||--o{ ORDER_ITEM : "snapshot of"
    ADDRESS ||--o{ ORDER : "ships to"
    COUPON ||--o{ ORDER : "applied to"
    COUPON ||--o{ CART : "applied to"
    FABRIC ||--o{ MTM_REQUEST : "chosen for"
    MEASUREMENT_PROFILE ||--o{ MTM_REQUEST : "measured by"

    CATEGORY { uuid id PK; string name; string slug UK; text description; string image; int sort_order; bool is_active }
    COLLECTION { uuid id PK; string name; string slug UK; string hero_image; text description; bool is_featured; int sort_order }
    FABRIC { uuid id PK; string name; string slug UK; string mill; string origin; string composition; int weight_gsm; string weave; string season; string color; string color_hex; string swatch_image; text care_notes }
    PRODUCT { uuid id PK; string title; string slug UK; string short_description; text description; uuid category_id FK; uuid fabric_id FK; int base_price; int compare_at_price; string currency; enum fit; string lapel_style; string closure; string lining; string origin; string_arr tags; bool is_featured; bool is_new; enum status; int popularity; numeric rating_avg; int rating_count; string seo_title; string seo_description; tsvector search_vector }
    PRODUCT_IMAGE { uuid id PK; uuid product_id FK; string url; string alt; int position; enum type; int width; int height; string blur_data_url }
    PRODUCT_VARIANT { uuid id PK; uuid product_id FK; string sku UK; enum size; string color; string color_hex; int stock; int price_override }
    PRODUCT_COLLECTION { uuid product_id PK; uuid collection_id PK; int position }
    REVIEW { uuid id PK; uuid product_id FK; uuid user_id "nullable"; string author_name; string author_email; int rating; string title; text body; enum fit_feedback; bool is_verified; bool is_approved }
    CART { uuid id PK; string guest_token UK; uuid user_id "nullable"; uuid coupon_id FK; enum status }
    CART_ITEM { uuid id PK; uuid cart_id FK; uuid variant_id FK; int quantity; int unit_price }
    WISHLIST { uuid id PK; string guest_token UK; uuid user_id "nullable" }
    WISHLIST_ITEM { uuid id PK; uuid wishlist_id FK; uuid product_id FK }
    ADDRESS { uuid id PK; uuid user_id "nullable"; string full_name; string line1; string line2; string city; string region; string postal_code; string country; string phone }
    ORDER { uuid id PK; string order_number UK; uuid user_id "nullable"; string guest_token; enum status; int subtotal; int shipping; int discount; int tax; int total; string currency; enum payment_method; enum payment_status; enum delivery_method; string contact_email; string contact_phone; uuid shipping_address_id FK; uuid billing_address_id FK; uuid coupon_id FK; string coupon_code; text notes; timestamp placed_at }
    ORDER_ITEM { uuid id PK; uuid order_id FK; uuid variant_id FK; uuid product_id; string title; string sku; string size; string color; string image; int unit_price; int quantity; int line_total }
    COUPON { uuid id PK; string code UK; enum type; int value; int min_subtotal; timestamp starts_at; timestamp ends_at; int usage_limit; int used_count; bool is_active }
    MEASUREMENT_PROFILE { uuid id PK; uuid user_id "nullable"; string guest_token; string name; jsonb measurements; enum unit; string height; string weight; enum fit_preference }
    MTM_REQUEST { uuid id PK; string reference UK; uuid fabric_id FK; uuid measurement_profile_id FK; jsonb style; string lining; string monogram; int estimated_price; date preferred_fitting_date; string contact_name; string contact_email; string contact_phone; enum status }
    BULK_ORDER_INQUIRY { uuid id PK; string reference UK; string company; string contact_name; string email; string phone; enum business_type; int quantity; jsonb products; date deadline; text notes; enum status }
    JOURNAL_POST { uuid id PK; string title; string slug UK; string excerpt; string cover_image; text body; string_arr tags; string author; int reading_minutes; timestamp published_at }
    NEWSLETTER_SUBSCRIBER { uuid id PK; string email UK; string source; timestamp confirmed_at; timestamp unsubscribed_at }
    CONTACT_MESSAGE { uuid id PK; string name; string email; string subject; text message; enum status }
    SETTING { string key PK; jsonb value }
```

Indexes:

- **products:** `slug` (unique); `category_id`; `fabric_id`; `base_price`; `created_at`; `status`; `(is_featured, status)`; GIN on `search_vector`; GIN `gin_trgm_ops` on `title`.
- **product_variants:** `(product_id, size)`, `sku` (unique), `stock`.
- **categories and fabrics:** GIN `gin_trgm_ops` on `name`, used by suggest.
- **reviews:** `(product_id, is_approved, created_at)`.
- **carts and wishlists:** a partial unique index on `guest_token` WHERE `user_id IS NULL`, plus an index on `user_id`. This is the Phase 2 merge hook: on login, items from the guest cart move into the user cart, quantities are capped at stock, and the guest cart is marked `merged`.
- **cart_items:** `(cart_id, variant_id)` unique.
- **wishlist_items:** `(wishlist_id, product_id)` unique.
- **orders:** `order_number` (unique) and `(contact_email, order_number)` for tracking.

Search: a trigger keeps `search_vector` up to date (`setweight` A = title, B = tags + fabric name, C = short description). It is a trigger because `array_to_string` isn't immutable, so a generated column can't use it.

Order numbers: `AS-YYYY-000123` from a Postgres sequence `order_number_seq`, so two parallel checkouts can never get the same number.

Enums are defined in `utils/shared/constants.ts`, and the drift test compares them with the client:

- sizes `36R … 48L`
- fit `slim | regular | classic`
- order status `pending | confirmed | processing | shipped | delivered | cancelled`
- payment status `unpaid | paid | refunded | failed`
- payment method `cod | stripe | sslcommerz`
- delivery `standard | express`
- fit feedback `small | true | large`

---

## 3. API contract (`/api`)

Success: `{ success: true, message: string | null, data, meta? }`. Error: `{ success: false, message, errors?: { field: string[] } }`. Lists carry `meta: { page, limit, total, totalPages }`; `limit` defaults to 24 and is capped at 60. Each route validates its input with Zod and answers bad input with 422.

| Method        | Path                                  | Query / body                                                                                                                                    | Returns                                                                                                             | Notes                                                                                                                                                                                             |
| ------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET           | `/health`                             |                                                                                                                                                 | `{ status, database }`                                                                                              | Also at `/api/health`                                                                                                                                                                             |
| GET           | `/products`                           | `page limit category collection fabric size color fit minPrice maxPrice inStock isNew q sort`                                                   | `ProductCard[]` + meta                                                                                              | `category`, `size` and `color` accept comma lists; `sort ∈ newest, price_asc, price_desc, rating, popular`                                                                                        |
| GET           | `/products/facets`                    | same filters                                                                                                                                    | `{ categories[], sizes[], colors[], fabrics[], fits[], price: {min,max,buckets[]} }` each `{ value, label, count }` | Disjunctive counts                                                                                                                                                                                |
| GET           | `/products/:slug`                     |                                                                                                                                                 | product + images + variants + fabric + category + collections + `rating: {avg,count,histogram,fit}`                 | 404 for drafts, archived or missing                                                                                                                                                               |
| GET           | `/products/:slug/related`             | `limit`                                                                                                                                         | `ProductCard[]`                                                                                                     | Same category, then same fabric, then same collection                                                                                                                                             |
| GET           | `/products/:slug/complete-the-look`   |                                                                                                                                                 | `ProductCard[]`                                                                                                     | Trousers / waistcoat / shirt / accessories that suit the product's fabric colour (an addition the PDP needs)                                                                                      |
| GET           | `/products/:slug/reviews`             | `page limit rating sort(newest, highest, lowest)`                                                                                               | `Review[]` + meta                                                                                                   | Approved reviews only                                                                                                                                                                             |
| POST          | `/products/:slug/reviews`             | `authorName authorEmail rating title body fitFeedback`                                                                                          | `Review`                                                                                                            | Rate-limited. Saved as `isApproved: false` unless `REVIEWS_AUTO_APPROVE=true` (default true in dev)                                                                                               |
| GET           | `/categories`                         |                                                                                                                                                 | `Category[]` with product counts                                                                                    |                                                                                                                                                                                                   |
| GET           | `/collections` · `/collections/:slug` |                                                                                                                                                 | `Collection[]` · collection (products come from `/products?collection=`)                                            |                                                                                                                                                                                                   |
| GET           | `/fabrics` · `/fabrics/:slug`         | `page limit weave season composition minWeight maxWeight`                                                                                       | `Fabric[]` + meta · fabric                                                                                          |                                                                                                                                                                                                   |
| GET           | `/search/suggest`                     | `q` (≥ 2 chars)                                                                                                                                 | `{ products[≤6], categories[≤3], fabrics[≤3] }`                                                                     | Full-text search first, then `similarity()` above 0.25 so typos still match                                                                                                                       |
| GET           | `/cart`                               |                                                                                                                                                 | `Cart { items[], subtotal, discount, shipping, freeShippingThreshold, total, coupon, warnings[] }`                  | Creates the guest cookie if missing. `warnings` covers price changes and stock shortfalls                                                                                                         |
| POST          | `/cart/items`                         | `variantId quantity`                                                                                                                            | `Cart`                                                                                                              | Adds to an existing line; quantity is capped at stock with a warning, 409 if sold out                                                                                                             |
| PATCH         | `/cart/items/:id`                     | `quantity`                                                                                                                                      | `Cart`                                                                                                              | 0 removes the line                                                                                                                                                                                |
| DELETE        | `/cart/items/:id` · `/cart`           |                                                                                                                                                 | `Cart`                                                                                                              |                                                                                                                                                                                                   |
| POST · DELETE | `/cart/coupon`                        | `code`                                                                                                                                          | `Cart`                                                                                                              | 422 with a specific reason: unknown, expired, not started, used up, or below the minimum subtotal                                                                                                 |
| GET           | `/wishlist`                           |                                                                                                                                                 | `{ items: ProductCard[] }`                                                                                          |                                                                                                                                                                                                   |
| POST          | `/wishlist`                           | `productId`                                                                                                                                     | wishlist                                                                                                            | Adding the same product twice does nothing                                                                                                                                                        |
| DELETE        | `/wishlist/:productId`                |                                                                                                                                                 | wishlist                                                                                                            |                                                                                                                                                                                                   |
| POST          | `/orders`                             | `contact{email,phone} shippingAddress billingSameAsShipping billingAddress? deliveryMethod paymentMethod notes?`                                | `{ orderNumber, order }`                                                                                            | One transaction: lock variants, re-check stock and prices, redeem the coupon (`used_count < usage_limit` under lock), decrement stock, empty the cart. 409 with per-line details if stock ran out |
| GET           | `/orders/track`                       | `orderNumber email`                                                                                                                             | order summary + status timeline                                                                                     | Same 404 for a wrong email or a wrong number, so the endpoint can't be used to check whether an order exists                                                                                      |
| GET           | `/orders/:orderNumber`                | (guest cookie must match)                                                                                                                       | order                                                                                                               | Feeds the confirmation page                                                                                                                                                                       |
| POST          | `/made-to-measure`                    | `fabricId style{lapel,buttons,vents,pockets} lining monogram? measurements{…} unit fittingDate? contact{…}`                                     | `{ reference, estimatedPrice }`                                                                                     | Price is recalculated on the server; emails the shop                                                                                                                                              |
| POST          | `/made-to-measure/estimate`           | same, partial                                                                                                                                   | `{ estimatedPrice, breakdown[] }`                                                                                   | Feeds the wizard's running price                                                                                                                                                                  |
| POST          | `/bulk-orders`                        | `company contactName email phone businessType products[{productId?, description, quantity}] deadline? notes? privateLabel? packaging? samples?` | `{ reference }`                                                                                                     | Minimum 10 pieces in total; emails the shop                                                                                                                                                       |
| GET           | `/bulk-orders/tiers`                  |                                                                                                                                                 | `[{ minQty, discountPct }]`                                                                                         | Feeds the price preview                                                                                                                                                                           |
| POST          | `/newsletter`                         | `email source?`                                                                                                                                 | `null`                                                                                                              | Always answers the same whether or not the email was already subscribed, so the endpoint can't be used to check who is on the list                                                                |
| POST          | `/contact`                            | `name email subject? message`                                                                                                                   | `null`                                                                                                              | Emails the shop                                                                                                                                                                                   |
| GET           | `/journal` · `/journal/:slug`         | `page limit tag`                                                                                                                                | `JournalPost[]` + meta · post                                                                                       |                                                                                                                                                                                                   |
| GET           | `/settings/public`                    |                                                                                                                                                 | `{ freeShippingThreshold, announcement[], currency, shippingRates }`                                                |                                                                                                                                                                                                   |
| GET           | `/sitemap.xml`                        |                                                                                                                                                 | XML                                                                                                                 | Products, categories, collections, fabrics, journal posts, static pages                                                                                                                           |

Payments: the `PaymentService` interface is `{ initiate(order): Promise<PaymentInitResult>; verify(payload): Promise<PaymentVerifyResult> }`.

- `CodPaymentAdapter` is the only one that works in Phase 1 (`payment_status = unpaid`).
- The `StripePaymentAdapter` and `SslcommerzPaymentAdapter` stubs throw `501 Not Implemented`.
- The checkout only offers the methods whose adapter reports `enabled`.

Rate limits:

- global: 300 requests per 15 min per IP
- `POST` reviews, contact, newsletter, bulk orders and made-to-measure: 10 per 15 min
- `/orders/track`: 20 per 15 min

---

## 4. Page and route map

| Route                                                                                  | Page                                                                                            | Layout   | Data                                                                                    |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------- |
| `/`                                                                                    | Home                                                                                            | Main     | featured collections, new arrivals, categories, fabrics, top reviews, journal, settings |
| `/products`                                                                            | Shop                                                                                            | Main     | products + facets, all filters in the URL                                               |
| `/category/:slug`                                                                      | Category (Shop with the category fixed)                                                         | Main     |                                                                                         |
| `/collections/:slug`                                                                   | Collection (Shop + hero)                                                                        | Main     |                                                                                         |
| `/products/:slug`                                                                      | ProductDetail                                                                                   | Main     | product, reviews, related, complete-the-look, recently viewed                           |
| `/made-to-measure`                                                                     | MadeToMeasure wizard (step in `?step=`)                                                         | Main     | fabrics, estimate                                                                       |
| `/fabrics` · `/fabrics/:slug`                                                          | Fabrics · FabricDetail                                                                          | Main     |                                                                                         |
| `/bulk-orders`                                                                         | BulkOrders                                                                                      | Main     | tiers, products                                                                         |
| `/wishlist` · `/cart`                                                                  | Wishlist · Cart                                                                                 | Main     |                                                                                         |
| `/checkout`                                                                            | Checkout (one page, 5 sections)                                                                 | Checkout | cart, settings                                                                          |
| `/order/confirmation/:orderNumber`                                                     | OrderConfirmation                                                                               | Checkout |                                                                                         |
| `/order/track`                                                                         | OrderTracking                                                                                   | Main     |                                                                                         |
| `/our-story` · `/journal` · `/journal/:slug`                                           | OurStory · Journal · JournalPost                                                                | Content  |                                                                                         |
| `/contact` · `/faq` · `/shipping` · `/returns` · `/size-guide` · `/privacy` · `/terms` | static content pages                                                                            | Content  |                                                                                         |
| `*`                                                                                    | NotFound (404); router `errorElement` = ErrorPage (500)                                         | Main     |                                                                                         |
| † `/account/*`, `/login`, `/dashboard/*`                                               | not built; `routes/guards/RequireAuth.jsx` and `RequireRole.jsx` already exist and pass through |          |                                                                                         |

Shop URL example: `/products?category=solids,evening&size=40R&color=navy&minPrice=20000&maxPrice=50000&inStock=1&sort=price_asc&page=2&density=3`. `useUrlFilters` is the only thing that reads or writes these parameters. Changing a filter resets `page`, and each change is a new history entry, so the back button undoes the last filter.

Sort labels come only from `SORT_OPTIONS` in `constants.js`: `[{ key: 'newest', label: 'Newest' }, { key: 'price_asc', label: 'Price: Low → High' }, …]`. The server's `SORT_KEYS` must match, and the drift test fails otherwise.

`data-testid` naming: `area-element[-qualifier]`, e.g. `product-card-quick-add`, `filter-size-40R`, `cart-drawer-qty-increase`, `checkout-place-order`.

---

## 5. Design tokens

CSS variables live in `index.css`, and Tailwind reads them in `tailwind.config.js`. Dark mode switches on `[data-theme="dark"]`. Phase 1 ships light only, with dark values defined and a hidden toggle. (Changed since: the dark "premium" palette is now the default in `:root`, and the original light palette is kept under `[data-theme="light"]`.)

| Token                                                    | Light                                                                                                                            | Dark          | Use                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------- |
| `--color-bg`                                             | `#F7F3EC` ivory                                                                                                                  | `#141311`     | page                                                      |
| `--color-surface`                                        | `#EFE8DC` bone                                                                                                                   | `#1C1A17`     | cards, drawers                                            |
| `--color-surface-2`                                      | `#E5DCCB`                                                                                                                        | `#25221E`     | hover, chips                                              |
| `--color-ink`                                            | `#1E1C1A` charcoal                                                                                                               | `#F2EDE4`     | text                                                      |
| `--color-ink-muted`                                      | `#5E5850`                                                                                                                        | `#B3AA9D`     | secondary text (≥ 4.5:1 on bg)                            |
| `--color-line`                                           | `#D8CFBF`                                                                                                                        | `#37332D`     | borders                                                   |
| `--color-accent`                                         | `#6E1F2A` oxblood                                                                                                                | `#C0606C`     | CTA, sale, focus                                          |
| `--color-accent-ink`                                     | `#FFFFFF`                                                                                                                        | `#141311`     | text on accent                                            |
| `--color-brass`                                          | `#9A7B45`                                                                                                                        | `#C9A866`     | ornament only, never body text                            |
| `--color-success` / `--color-warning` / `--color-danger` | `#3E6B48` / `#9A6A12` / `#A2312B`                                                                                                | lighter tints | stock, toasts                                             |
| Fonts                                                    | `--font-display: "Cormorant Garamond"` (500/600, italic 500), `--font-sans: "Inter"` (400/500/600)                               |               | self-hosted, `font-display: swap`, display face preloaded |
| Type scale                                               | 12 · 14 · 16 · 18 · 22 · 28 · 36 · 48 · 64 · 84 px (fluid `clamp()` from 36 up)                                                  |               |                                                           |
| Tracking                                                 | eyebrow labels `0.18em` uppercase 12px                                                                                           |               |                                                           |
| Spacing                                                  | 4-px base; section rhythm 64 / 96 / 128 px                                                                                       |               |                                                           |
| Radius                                                   | `--radius-sm 2px`, `--radius 4px`, `--radius-pill 999px`                                                                         |               | mostly square, tailoring feel                             |
| Shadow                                                   | `--shadow-1 0 1px 2px rgb(30 28 26 / .06)`, `--shadow-2 0 12px 32px -12px rgb(30 28 26 / .25)`                                   |               |                                                           |
| Motion                                                   | `--ease-out cubic-bezier(.22,1,.36,1)`; 150 ms (hover), 300 ms (drawer), 600 ms (reveal); all off under `prefers-reduced-motion` |               |                                                           |
| Layout                                                   | container 1440px, gutters 16 / 24 / 40; breakpoints sm 640, md 768, lg 1024, xl 1280, 2xl 1536                                   |               |                                                           |
| Images                                                   | product 4:5, lifestyle 3:2, hero 16:9 desktop / 4:5 mobile; `srcset` 320–1600w WebP + AVIF; blur placeholder                     |               |                                                           |

---

## 6. Milestones (each ends runnable, with files changed, commands, how to verify)

> **Superseded order (14 Dec 2026):** milestones (d)–(h) now follow the wholesale milestones W1–W4. See `docs/ROADMAP.md`. The descriptions below still define what (d)–(h) contain.

**(a) Scaffolding, DB, migrations, seeders**

Monorepo skeleton, configs, tooling (ESLint, Prettier, Husky), both Dockerfiles, compose, and both READMEs. Server libs (config, db, logger, mail, storage, app), all models + `0001_init.ts`, and the base and demo seeds. Demo data: 48 products across all 9 categories, 3–5 images and 6–10 variants each, with some stock at 0 and some at 1–3. Also 0–12 reviews per product, 10 fabrics, 4 collections, 6 journal posts and 3 coupons (one valid, one expired, one used up). The client is a Vite shell that shows `/api/health`.

Verify:

- `npm run typecheck`, `build`, `lint` and `test:unit`.
- `db:migrate`, `db:seed:demo` and `db:rollback` against your local DB. I'll ask before connecting.
- `docker compose up` boots all three.

**(b) Catalog APIs and tests**

Categories, collections, fabrics, the product list with every filter and sort, facets, detail, related, complete-the-look, reviews (list and create), suggest, `settings/public`, and the sitemap.

Tests:

- Unit: query parsing, paginate meta, facet builder, money.
- API: happy path, validation, a draft product returns 404, `meta.total` equals the filtered count, sort order is right, suggest finds `"chacol"` (charcoal), and pagination edges.

**(c) Design system and layout shell**

Tokens, fonts, every component in `components/`, MainLayout / CheckoutLayout / ContentLayout, AnnouncementBar, sticky shrinking Navbar with mega menu, Footer, 404/500, cookie consent, back-to-top, and toasts.

Tests: RTL on Modal/Drawer focus trap, Accordion, Tabs, and keyboard navigation in the mega menu.

**(d) Shop and product detail**

Shop:

- `useUrlFilters`, the filter sidebar and mobile drawer with live facet counts, chips, Clear all, the density toggle, and Load more with an accurate count.
- Product card with hover swap, badges, swatches, Quick View and Quick Add, plus the made-to-measure tile in the grid and empty states.

Product detail:

- Gallery with zoom, lightbox and swipe; variant selector; size guide modal; Find my size; tabs.
- Delivery estimate, sticky add-to-cart bar, share buttons.
- Reviews with histogram, fit bar, filters and write form.
- Related, complete-the-look, recently viewed, and JSON-LD.

Tests: RTL on the filter sidebar (URL sync, back button), the variant selector (sold out, "Only 2 left"), and the Find my size logic.

**(e) Cart, wishlist, search**

Guest-token middleware and the cart/wishlist services. Optimistic RTK Query updates that roll back on error. Cart drawer (stepper, free-shipping bar, upsell, coupon) and cart page. Wishlist page with header counts. Search overlay (⌘/Ctrl + K, arrow-key navigation, recent and trending searches).

Tests:

- API: add over stock, sold out, each coupon failure reason, a guest cannot touch another guest's cart.
- RTL: cart drawer.

**(f) Checkout and orders**

One-page checkout with Zod address validation. `PaymentService` + COD, Stripe and SSLCommerz stubs. Order placement in one transaction with row locks; confirmation; tracking.

Tests:

- API: happy path; out of stock between cart and checkout returns 409 and nothing changes.
- API: two concurrent orders for the last unit → exactly one succeeds.
- API: price changed since the item was added to the cart → warning; coupon usage limit under concurrency; tracking with the wrong email → 404.

**(g) Made-to-measure, bulk orders, content**

Made-to-measure wizard (6 steps, live summary, running price, resumes from localStorage) with the estimate and submit APIs. Bulk orders form with the tier preview. Fabrics library and detail page. Our Story, Journal list and article, Contact, searchable FAQ, Shipping, Returns, Size Guide, Privacy, Terms. Newsletter and contact forms. Mail notifications go to the log transport when SMTP isn't set.

Tests: API validation for each form, plus RTL on the wizard's step guard and resume.

**(h) Performance, accessibility and SEO pass**

Route prefetch on hover, AVIF/WebP `srcset` audit, CLS fixes, per-page Helmet meta + canonical, OG injection for shared links, robots.txt pointing at `/api/sitemap.xml`. Lighthouse runs on Home, Shop, PDP and Checkout with scores reported; axe checks; keyboard-only walkthrough; reduced motion.

Fix anything under 90. I'll report the real numbers, including any I couldn't get to 90 and why.

**Commits:** Conventional Commits, one or more per milestone, made only when you ask. Pushing needs a separate ask each time.

---

## 7. What I can and can't verify

- **Can, on this machine:**
  - typecheck, lint and build for both apps
  - unit tests
  - API tests against a local `advance_suite_test` DB, after you OK each connection; the test guard refuses any DB not named `*_test` on localhost
  - Lighthouse and axe in the built-in browser
- **Can't fully verify:**
  - real email delivery (no SMTP; log transport instead)
  - Stripe and SSLCommerz (stubs by design)
  - CI itself, until something is pushed to GitHub
  - Safari and iOS rendering (Chromium only here)
