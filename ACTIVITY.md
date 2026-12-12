# Activity

## 2026-11-14 — Standalone UI starter

- Summary: Extracted the existing navigation shell, 12 theme presets, shared primitives, DataTable, and FilterModal; replaced POS-dependent providers and actions with neutral starter routes and branding. Added independent browser preferences, mobile drawer behavior, strict TypeScript, and browser checks.
- Files: Initial scaffold under `src/`, project config, documentation, `e2e/starter.spec.ts`.
- Verification: Independent npm install completed with a new package-lock.json. `npm run build` passed (strict TypeScript + Vite; bundle-size advisory only). `npm run test:e2e` passed all 5 Chromium tests covering dialog/toast/table interaction without service requests, all 12 themes and reload persistence, desktop pin/group/workspace navigation, mobile drawer/overflow, and invalid theme/missing-route recovery. The sandbox initially blocked the localhost port; the permitted browser-test rerun passed. Dedicated browser-control host was unavailable; direct manual Chrome verification has not been completed.
- Next step: Customize the branding/navigation and begin the next project's first feature.

## 2026-11-14 — Dummy analytics dashboard

- Summary: Replaced the welcome-only dashboard with fictional revenue, collection, outstanding, and net-profit cards; interactive 7/30/90-day periods; sales/collection area chart; revenue channel donut; searchable recent orders; and a top-performer list. Reused the existing cards, chart primitives, select, input, avatar, badge, and DataTable with semantic theme colors. Fixtures are deterministic and independent of any backend.
- Files: `src/pages/DashboardPage.tsx`, `src/components/dashboard/DashboardCharts.tsx`, `src/data/dashboard-demo.ts`, `e2e/dashboard.spec.ts`, `e2e/starter.spec.ts`, `README.md`, `ACTIVITY.md`.
- Verification: Strict TypeScript and production build passed (`npm run build`; existing bundle-size advisory remains). All 7 Playwright browser tests passed, covering period/card/order updates, search/empty results, charts, Geist font loading, mobile/light-theme layout, existing component interactions, and all 12 saved themes. Reviewed desktop dark and mobile light screenshots. A temporary staging dependency symlink initially blocked font serving; the staging copy was corrected and the suite passed without that issue. Direct manual Chrome inspection has not been completed.
- Next step: Replace local fixtures with the next project's real data when its domain is decided.

## 2026-11-14 — Shared agent workflow

- Summary: Adapted the source project's shared agent instructions for this starter: Codex standards, seven Cursor rules, fresh repository memory and product scan, planning templates, and focused activity history. The existing ACTIVITY.md remains the canonical project log. Removed source-product backend/domain/history assumptions and preserved the current dashboard changes.
- Files: `AGENTS.md`, `.codex/README.md`, `.cursor/rules/00-product-context.mdc` through `06-repository-parity.mdc`, `.cursor/activities/README.md`, `.cursor/activities/authactivity.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, `docs/REPO_MEMORY.md`, `rules.md`, `plan/README.md`, `plan/templates/PLAN.md`, `plan/templates/PHASE.md`, `README.md`, `ACTIVITY.md`.
- Verification: Checked all 19 document files, internal Markdown targets, current source paths, seven Cursor metadata headers, and shared instruction consistency. An independent read-only review found no blockers after aligning the plan trigger wording. Documentation only; no application source changes, runtime tests, or server starts. Starter ports remain closed.
- Next step: Record the next project's real requirements and architecture in memory/the product scan when they are decided.

## 2026-11-20 — Local PostgreSQL connection

- Summary: Created local PostgreSQL database `starter_db` without importing fixtures or altering existing databases. Added a loopback-only Node/TypeScript API, bounded node-postgres pool, read-only `/api/health`, connection-check command, server-only ignored local environment, safe example, and Vite development proxy. No application tables or database-backed UI were added.
- Files: `server/db.ts`, `server/index.ts`, `server/check-db.ts`, `.env` (ignored), `.env.example`, `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.server.json`, `vite.config.ts`, `README.md`, `AGENTS.md`, `docs/REPO_MEMORY.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, `.cursor/rules/00-product-context.mdc`, `.cursor/activities/authactivity.md`, `plan/2026-11-20-postgresql/`, `rules.md`, `ACTIVITY.md`.
- Verification: SQL confirmed database name and zero public application tables; `npm run db:check` passed; temporary Node integration checks passed HTTP 200/503/404/405 and Vite proxy access to the live PostgreSQL-backed health route. `npm run build` passed (TypeScript including server; existing bundle-size advisory); `npm run test:e2e` passed all 7 tests. `.env` is ignored, built assets contain no database URL/configuration references, and `git diff --check` passed. No UI was changed; no direct manual browser pass was performed. Sandbox network restrictions required permitted retries for npm/PostgreSQL. npm reported 4 moderate advisories; no unrelated dependency upgrades were attempted. All temporary verification servers stopped; existing PostgreSQL service left running.
- Next step: Completed connection setup. Define the next project's domain before adding tables and replacing demo data.

## 2026-11-20 — SaaS starter direction and phased plan

- Summary: Captured future requirements for independent customer signup/workspaces and team users with permissions. Documented proposed identity/membership separation, workspace-scoped capabilities, tenant isolation, secure invitations, runtime database roles, and phased implementation/verification. No application behavior or database schema changed.
- Files: `plan/2026-11-20-saas-foundation/PLAN.md`, `plan/2026-11-20-saas-foundation/PHASE-01-2026-11-20.md` through `PHASE-04-2026-11-20.md`, `docs/REPO_MEMORY.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, `.cursor/activities/authactivity.md`, `ACTIVITY.md`.
- Verification: Read existing source/boundaries, checked primary OWASP/PostgreSQL guidance, validated new relative Markdown links and planned/current-state consistency, and ran `git diff --check`. Documentation only; no builds, browser checks, server starts, or database changes.
- Next step: Planning capture complete. Future SaaS implementation starts with Phase 01 auth/email integration and security design; runtime phases remain planned.

## 2026-11-20 — Reusable SaaS foundation

- Added verified signup, sign-in/out and recovery, PostgreSQL workspaces, Owner/Admin/Member access, invitations, membership management, and ownership transfer. Applied the migration to local starter_db and configured an ignored local email outbox.
- Files: `server/auth.ts`, `server/mail.ts`, `server/saas.ts`, `server/workspaces.ts`, `server/migrate.ts`, `server/migrations/`, `server/index.ts`, `src/features/saas/`, `src/App.tsx`, `src/components/sidebar/sidebar-items.ts`, `e2e/saas/`, `playwright*.config.ts`, package and environment configuration, setup and architecture guidance, and `plan/2026-11-20-saas-foundation/`.
- Verification: Fresh and repeat migrations, live local health and runtime connection, production build, 7 frontend regressions and 1 SaaS integration/browser test passed. Browser access host was unavailable for interactive inspection. Local outbox used instead of real SMTP. Temporary servers and test database stopped or removed.
- Next step: Use the implemented starter when beginning a new product. Configure HTTPS, SMTP, rate limits and backups for that deployment.

## 2026-11-20 — Local development sign-in card

- Added a Vite terminal card for the seeded account with the sign-in URL, email, password, and workspace information. Configured the local values in ignored `.env`.
- Files: `vite.config.ts`, `.env` (ignored), `.env.example`, `README.md`, `rules.md`, and `ACTIVITY.md`.
- Verified the production build, interactive startup card on the local auth port, suppression on an alternate port, and absence of seeded credentials from built assets. Temporary Vite servers stopped. No frontend flow changed.

## 2026-11-21 — Sign in before opening the dashboard

- Moved signup, sign-in, recovery and invitation screens to a public layout. The session gate redirects signed-out visitors to sign-in. Successful sign-in opens the dashboard and sign-out from Workspaces returns to sign-in.
- Files: `src/App.tsx`, `src/features/saas/{AccountGate,SaasPage}.tsx`, `src/features/saas/client.ts`, `vite.config.ts`, `e2e/`, `README.md`, `docs/REPO_MEMORY.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, and `ACTIVITY.md`.
- Verified: Production build, seven frontend regressions and the SaaS browser test passed. That test covered a signed-out direct link, dashboard after sign-in and reload, and redirect after session revocation. Browser access host was unavailable for interactive inspection. Temporary test servers stopped.

## 2026-11-21 — Local sign-in origin

- Reproduced sign-in rejection from the localhost alias. Vite redirects browser navigation from the alternate loopback hostname to the configured local auth origin and reports port conflicts.
- Files: `vite.config.ts`, `playwright.saas.config.ts`, `e2e/saas/workspaces.spec.ts`, `README.md`, `ACTIVITY.md`, and `rules.md`.
- Verified the redirect on the running local frontend, successful sign-in and dashboard access after the redirect in Chromium, and a passing production build.

## 2026-11-21 — NestJS and GraphQL API

- Replaced the Node HTTP entry point with NestJS and Express. Added Apollo schema and resolvers for workspace and team operations and connected the React UI to GraphQL. Kept Better Auth, health and workspace HTTP compatibility and PostgreSQL tenant rules.
- Files: `server/{index,api.module,saas,workspaces,workspace-schema,workspace-resolver}.ts`, `src/features/saas/`, package and TypeScript configuration, Playwright SaaS config and spec, repository guidance, and `plan/2026-11-21-nest-graphql/`.
- Verified: API and frontend build, seven frontend browser tests, and the isolated SaaS browser/API test with GraphQL session, origin, workspace scope, and invitation replay checks. Confirmed NestJS watch mode and live seeded GraphQL access. Interactive browser host was unavailable. Scoped GraphQL Tools override removed the new high advisory. Four existing moderate npm advisories remain. Replaced the old local API process with NestJS on port 5182.

## 2026-11-21 — Dedicated NestJS backend workspace

- Mirrored the POS backend directory conventions in `apps/backend`. Moved Nest bootstrap and module composition, Auth and Workspaces modules, GraphQL config/schema/resolvers, shared infrastructure, PostgreSQL migrations, and scripts into the workspace. The frontend stays at the repository root.
- Files: `apps/backend/`, root npm/TypeScript configuration and lockfile, `playwright.saas.config.ts`, `.env.example`, ignored local `.env` outbox path, repository guidance, and `plan/2026-11-21-backend-project/`.
- Verified: Backend and frontend type checks and build, fresh and repeat migrations in a disposable database, 7 frontend regressions, 1 full SaaS test, live PostgreSQL health, seeded sign-in and GraphQL workspace access. No UI change or manual browser check. Restarted the moved backend on port 5182. Kept Node 22 compatibility by using Nest CLI 11 with the existing Nest runtime. npm also reports moderate advisories in the dependency tree.

## 2026-11-21 — Unified application and package layout

- Moved the web app and frontend configuration into `apps/frontend`. Registered `apps/*` and `packages/*` under one npm lockfile. Added both requested `.gitkeep` markers and a Claude Code entry point that imports the same shared guidance Codex and Cursor use.
- Files: `apps/frontend/`, `packages/.gitkeep`, root package and lockfile, `.gitignore`, `README.md`, `CLAUDE.md`, `AGENTS.md`, Cursor guidance, repository memory, and `plan/2026-11-21-unified-architecture/`.
- Verified: Fresh npm ci from the manifests and lockfile, both app builds, all 7 frontend browser tests, the isolated SaaS browser and API test, documentation links, locked versions, and the live frontend proxy. No UI behavior changed and no separate manual browser pass was performed.
- Next step: The local migration is complete. Public release requires a repository destination and licensing decision.

## 2026-11-21 — Public-facing README and Claude Code rules

- Reworked the README with a project overview, author credit, version table, numbered setup, customization, and a guide to the shared agent workflow. Added path-scoped Claude Code rules for the frontend and backend.
- Files: `README.md`, `CLAUDE.md`, `.claude/rules/`, `.cursor/rules/06-repository-parity.mdc`, `docs/REPO_MEMORY.md`, `ACTIVITY.md`, and `rules.md`.
- Verified README links and anchors, lockfile versions, Claude rule YAML and path scopes, shared instruction import, and ignored local overrides. Documentation only. No build or browser checks were run.

## 2026-11-21 — Repeatable local development seed

- Added `npm run db:seed` at the root. It reads ignored environment settings and creates or reuses a verified account and its owned workspace in one transaction. It shares Better Auth password limits and the normal workspace provisioner.
- Files: Root and backend package manifests, both `.env.example` files, `apps/backend/scripts/seed-dev.ts`, backend auth and workspace service, root and backend READMEs, repository memory, and `plan/2026-11-21-dev-seed/`.
- Verified: Production build, SaaS browser regression, fresh and repeated seed against disposable PostgreSQL, password mismatch and environment guards, seeded sign-in, and live verification of the existing dev account. No frontend behavior changed or separate manual browser check was performed.

## 2026-11-21 — Ignore local plans

- Added the root `/plan/` rule to `.gitignore`. Existing plan files and templates remain available locally.
- Verified with `git check-ignore`, `git status`, and `git diff --check`. No plan files were tracked.
