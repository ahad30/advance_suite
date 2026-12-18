# Roadmap

This replaces the milestone order in §6 of `PHASE1_PLAN.md` (the rest of that plan, the data model, API contract and design tokens, still stands). Approved on 14 Dec 2026: wholesale first (W1–W4), with enough retail that no public link leads to a Not Found page.

The prototype is an independent SaihanLabs demonstration. All business figures, policies, stages and customers in it are fictional demo values until the owner confirms otherwise.

## Done

| Step | What                                                                   | Commit                    |
| ---- | ---------------------------------------------------------------------- | ------------------------- |
| (a)  | Scaffolding, database, migrations, demo seed                           | merged                    |
| (b)  | Catalog, search, facets, reviews, settings, sitemap APIs               | `4deef8b`                 |
| (c)  | Design system, layout shell, home page                                 | `8258d1c`                 |
| 0    | Checkpoint, audit (`docs/PROJECT-AUDIT.md`), this roadmap, `AGENTS.md` | merged                    |
| W1   | Wholesale storefront, quote builder, studio, fabric explorer, `/demo`  | merged                    |
| W2   | Demo roles, owner overview, pipeline board, inquiry detail, quotations | `feat/w2-owner-dashboard` |

## W1 — Wholesale storefront and quote builder

**W1a: storefront (client, plus one data-only migration `0002`)**

- Navy, ivory, charcoal and brass palette; burgundy kept for sale prices.
- A site-wide notice that this is an independent SaihanLabs demonstration.
- Navigation: Wholesale · Ready to Wear · Made to Measure · Fabrics · Private Label · About, with "Request a quote" and "Customer portal" in the header.
- Wholesale-first home: wholesale and retail entrances, how an order works, private label, fabrics, quote call to action. No unconfirmed promises (audit F6).
- Pages: Wholesale, Private Label, About (the prototype), Made to Measure (information), Fabric library and fabric detail, Ready to Wear catalogue with search and filters, product detail with size guide and availability.
- Footer shows only links whose pages exist.
- Playwright installed, with a smoke suite.

**W1b: quote builder (server and client; needs migration `0003`)**

- Migration `0003`: `inquiry_lines`, `inquiry_attachments`, `inquiry_drafts`, `inquiry_events`, new inquiry columns and statuses (see audit §5).
- Wholesale settings in `settings`: minimum order per category, minimum per size, upload types and size limit, currencies.
- `POST /api/wholesale/inquiries` (validated on the server), draft save and load, attachment upload (type sniffed from content, size-limited, stored outside the public folder).
- The 7-step builder at `/quote`: garments, styles, fabric and colour, size matrix, label and packaging, samples and files, delivery and company, review, then a reference number.
- Product context carries over: "Request a wholesale quote" on a product page opens the builder with that product chosen.

**Acceptance criteria**

1. Every header and footer link opens a real page (Playwright checks all of them).
2. A quote request for 100 suits across 36R–48R submits and returns a reference like `AS-Q-2612-0001`; the row exists with its lines, sizes and attachment.
3. Quantities below the configured minimum are rejected by the server with a field error, even if the client check is bypassed.
4. A file that is not PDF, PNG or JPEG by content is rejected; an accepted file is not reachable under `/uploads`.
5. A half-finished request survives a page reload and a browser restart (server draft keyed on the guest cookie).
6. The browser console shows no errors on any W1 page; no unconfirmed delivery, returns or alteration promise appears anywhere.

## W2 — Owner dashboard

Built in one change: `DEMO_MODE` and the demo role switch (in the prototype notice), `/owner` overview, `/owner/pipeline` board, `/owner/inquiries/:reference` detail with notes, follow-ups, files and history, and the quotation editor with revisions and a printable preview. Active orders and accepted quotations show once W3 adds orders.

- Demo role switcher: Owner, Wholesale customer (fictional company), Retail customer. Enforced by `requireRole` on the server; available only when `DEMO_MODE=true`.
- Executive overview: new inquiries, pending and approved quotations, pipeline value, active orders, follow-ups due, conversion rate, repeat customers, upcoming delivery dates, inquiries by source. Every figure labelled "Demo data".
- Pipeline board: inquiry status columns with move actions, inquiry detail with lines, files, internal notes, status history and quotation history.
- Quotation editor: line items, unit prices, quantities, discount, shipping estimate, currency, validity date, revisions, printable preview, send (simulated: nothing leaves the app).

**Acceptance criteria**

1. With `DEMO_MODE=false`, every `/api/owner/*` and `/api/portal/*` call returns 403 and the role switch returns 404.
2. An inquiry submitted in W1 appears on the board within one refresh, with no manual step.
3. Quote totals are computed on the server in minor units; a 3-line quote with a 10% discount and shipping matches a hand calculation to the cent.
4. Editing a sent quote creates revision 2 and marks revision 1 superseded; both stay visible.
5. Moving an inquiry records an event with the role and time; the history shows it.

## W3 — Customer portal, orders and production

- Portal for the wholesale demo customer: inquiries, quotations, accept or decline, order specifications, production progress, order history, repeat order, sample requests.
- Accepting a quotation creates one wholesale order in a transaction; `quotation_id` is unique, so a double click or a second tab cannot create two.
- Owner updates production stages (configurable list, demo defaults); each change is timestamped and shows in the portal.
- Playwright runs the full journey: request → quote → accept → order → stage updates → repeat order.

**Acceptance criteria**

1. Accepting the same quotation twice at the same moment creates exactly one order (API test with two concurrent requests).
2. A stage update by the owner is visible in the portal on the next load.
3. "Repeat order" opens the builder pre-filled from the previous order's specification.
4. The full journey passes in Playwright on desktop and mobile widths.

## W4 — Demo, marketing foundations, simulated AI

- `/demo`: guided walkthrough for a non-technical owner, before-and-after comparison, an illustrative opportunity calculator (inputs typed by the presenter, clearly labelled), roadmap, and a reset that only touches demo records.
- UTM capture on landing, inquiry source and segment reports, conversion events, wholesale landing pages with metadata.
- Simulated assistant: inquiry summary, lead-qualification suggestion, draft reply, follow-up suggestions, performance summary. Labelled "Simulated"; nothing is sent without approval; no paid AI dependency.

**Acceptance criteria**

1. Reset restores the demo data set and touches no record without the demo flag.
2. An inquiry that arrived via `?utm_source=linkedin` is counted under LinkedIn in the source report.
3. Every simulated feature carries a visible label, and no external request is made (checked in the network log).

## Then: retail completion

(d) full shop and product page features, (e) cart, wishlist, search overlay, (f) checkout and orders, (g) remaining content pages (journal done, with the newsletter sign-up; FAQ, contact; shipping, returns, privacy and terms only with owner-approved text), (h) performance, accessibility and SEO pass. The React Router 7 upgrade (audit F9) goes in as its own change after W1.

## Migrations

| Migration                    | What it changes                                                                                                                                                                        | Impact                                                                     | Rollback                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `0002_neutral_announcements` | Replaces the seeded announcement-bar texts (free shipping, complimentary alterations, appointments) with neutral ones. Only when the stored value is still exactly the seeded default. | One `settings` row. No schema change. Edited announcements are left alone. | `npm run db:rollback` restores the old texts, again only if the row still holds the new defaults. |
| `0003` (W1b)                 | Quote builder tables and inquiry columns, see audit §5.                                                                                                                                | Additive; existing inquiries keep their data.                              | Drops the new tables and columns.                                                                 |
| `0004` (W2)                  | `quotations` and `quotation_lines`; adds the `quotation` event type to `inquiry_events`.                                                                                               | Additive; no existing row changes.                                         | Drops both tables and the event type; refuses (and changes nothing) if a quotation event exists.  |

Commands (from `server/`, local database only, after approval): `npm run db:migrate` applies pending migrations, `npm run db:rollback` undoes the latest one. Back up first with `pg_dump -Fc advance_suite > before-0002.dump`; restore with `pg_restore -c -d advance_suite before-0002.dump`.

## Working rules

- Each milestone ends with lint, typecheck, unit, API, Playwright and build runs, reported with real results.
- Database changes are additive migrations, run on local databases only, and only after approval.
- Commits only when asked; pushes only with explicit approval each time.
