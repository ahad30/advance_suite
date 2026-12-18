# Guide for coding agents

Read this before changing anything in this repository. It applies to every agent (Claude, Codex or others) and to people.

## What this project is

An independent SaihanLabs demonstration prototype of a wholesale-first commerce and business-management platform for a menswear manufacturer. It uses the neutral brand "Advance Suite". It is not the Advance Suits website and must never claim to be: no copied text, images, logos, certifications, client names or manufacturing claims from advancesuits.com.

- Plan and order of work: `docs/ROADMAP.md`. Findings and data model: `docs/PROJECT-AUDIT.md`. Original architecture: `PHASE1_PLAN.md`.
- Server: `server/` (Express, TypeScript, Sequelize, PostgreSQL). Client: `client/` (React 18 JSX, Vite, RTK Query, Tailwind, Radix).

## Ground rules

1. **One agent per set of files at a time.** Do not edit files another agent is working on. Commit a stable state before handing over to another agent.
2. **No pushes, no pulls without approval.** Never push, force-push, open a pull request or pull without the owner's explicit approval for that action.
3. **Databases.** Local databases only. Never connect to a staging or production database. Ask before running migrations or seeds. API tests use a database named `*_test`; the test guard refuses anything else.
4. **Migrations are additive.** Never edit an applied migration (`0001_init.ts` and later). Add a new numbered migration with a working `down`.
5. **No invented business facts.** Delivery times, return policies, certifications, prices and production stages are demo values from `settings`, labelled as such in the UI.
6. **Demo data is fictional and labelled.** No real customer names, emails or companies.
7. **Never delete or weaken a test to make a suite pass.** Fix the code, or explain why the test is wrong and change it deliberately.
8. **No secrets in code.** Configuration comes from `.env` (never committed). The client never sees an API key.
9. **`DEMO_MODE` is a switch, not a login.** With it on, anyone can pick the Owner role and read every inquiry. The owner chose (18 Dec 2026) to keep the public demo on, so that deployment holds only fictional demo data. Real customer data needs real authentication first.

## Commands

| Task       | Server (`cd server`)                   | Client (`cd client`)                   |
| ---------- | -------------------------------------- | -------------------------------------- |
| Dev server | `npm run dev` (port 5000)              | `npm run dev` (5175)                   |
| Typecheck  | `npm run typecheck`                    | (editor, `jsconfig`)                   |
| Lint       | `npm run lint`                         | `npm run lint`                         |
| Unit tests | `npm run test:unit`                    | `npm test`                             |
| API tests  | `npm run test:api` (local `*_test` DB) |                                        |
| E2E tests  |                                        | `npm run e2e` (needs both dev servers) |
| Build      | `npm run build`                        | `npm run build`                        |

From the root, `npm run format` runs Prettier with the root config (tabs, 130 columns). The pre-commit hook formats and lints staged files.

## Conventions

- **Responses:** `{ success, message, data, meta }`; validation errors are 422 with field errors.
- **Money:** integer minor units (cents) everywhere; format only for display.
- **Statuses:** inquiry, quotation, order and production stage each have their own status and history. Do not collapse them into one field.
- **Client components:** files that export a component export only components (react-refresh); helpers go in their own file. Interactive elements carry `data-testid="area-element[-qualifier]"`.
- **Comments:** only where the code cannot explain itself, one line.
- **Commits:** Conventional Commits (`feat(wholesale): …`). No AI attribution lines.

## Definition of done

Lint, typecheck, unit tests, API tests (when server code changed), Playwright smoke tests and both builds pass, and the change was looked at in a browser at 375px and 1440px. Report what was run and what was not.
