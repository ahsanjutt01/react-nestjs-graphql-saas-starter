# Repository memory

Maintained facts for coding assistants. Read with [AGENTS.md](../AGENTS.md), [rules.md](../rules.md), and [ACTIVITY.md](../ACTIVITY.md). Update after confirmed product, architecture, workflow, or data-boundary changes. Last updated: 21 November 2026.

## Current purpose

A reusable React/Vite SaaS starter with independent workspaces, self-service accounts, invited teammates, and workspace-scoped permissions. Each project adds its own domain features and deployment settings. The dashboard shell still includes fictional example data.

## Verified stack and structure

- Frontend workspace: `apps/frontend`. React + Vite + strict TypeScript with React Router, Tailwind, shadcn/Radix, Geist, Recharts, TanStack Table, and Sonner.
- Backend workspace: `apps/backend` with its own [README](../apps/backend/README.md), package, Nest CLI config and TypeScript build. `src/main.ts` bootstraps NestJS/Express. `src/app.module.ts` composes the Auth, Workspaces and Database modules. Workspace schema and resolvers live in `src/workspaces/`, infrastructure in `src/common/`, and versioned SQL in `database/migrations/`. All these paths are relative to `apps/backend`.
- Local PostgreSQL database `starter_db` uses a restricted `starter_runtime` login for SaaS requests. Use a separate schema owner for migrations. Ignored `.env` holds runtime settings. See [setup instructions](../README.md#quick-start).
- Vite proxies `/api` for development. Auth uses database-backed cookies. Local email uses an opt-in private file outbox. Production uses HTTPS and SMTP.
- Tenant authorization checks current workspace membership and role on the server. PostgreSQL row policies provide a second layer. Future domain data must use the same scoped access boundary.
- The dashboard uses local fixtures after the frontend verifies the session with the API. Browser appearance preferences are separate from authentication.

## Working source map

Web source paths in this map and in the theme section are relative to `apps/frontend`. Browser tests and their configuration live at the repository root. New shared libraries can live under `packages/*`; native apps can be added under `apps/*`.

- Branding: `src/config/app.ts`; document metadata/title: `index.html`.
- Routes: `src/App.tsx`. The root opens `/signin` for signed-out users. Sign-in opens `/dashboard`. The dashboard shell, settings, components, blank page and workspaces share the session gate in `src/features/saas/AccountGate.tsx`. Signup, recovery and invitation links have public pages.
- Navigation groups: `src/components/sidebar/sidebar-items.ts`.
- Layout/sidebar/header: `src/components/layout/DashboardLayout.tsx`, `src/components/sidebar/app-sidebar.tsx`, `src/components/site-header.tsx`.
- UI primitives: `src/components/ui`; reusable composed widgets: `src/components/shared`.
- Dashboard: `src/pages/DashboardPage.tsx`, `src/components/dashboard/DashboardCharts.tsx`.
- Fictional fixtures: `src/data/dashboard-demo.ts`; 7/30/90-day selectors update cards, charts, and sample orders. Fixture dates end on 14 November 2026. Sample money values are illustrative only.
- SaaS screens: `src/features/saas/SaasPage.tsx` with routes for signup, recovery, workspaces and invite acceptance.
- Repeatable browser coverage: `e2e/starter.spec.ts`, `e2e/dashboard.spec.ts`, `playwright.config.ts`.

## Themes and navigation

Twelve presets: Cyan, Emerald, Violet, Amber, Indigo, OLED Pitch Black; five corresponding light accent presets and Pure Monochrome. CSS tokens live in `src/index.css`; preset metadata/storage handling in `src/hooks/use-theme-accent.ts`; `index.html` applies saved preferences before paint. Keep these aligned.

Appearance and pin preferences use `project_starter_` storage/cookie names. Desktop navigation supports hover expansion and a saved pin; mobile uses a drawer. Preserve active links, keyboard focus, labels, and mobile behavior.

## Commands and verification

- `npm ci`: install from the lockfile; see Node requirement in `package.json`.
- `npm run dev`: local frontend, configured for port 5180.
- `npm run dev:api` runs the NestJS server in watch mode with tsx. `npm run start:api` compiles it and runs `apps/backend/dist/main.js`. Commands are delegated to the backend workspace.
- `npm run db:migrate`: apply auth and workspace schema with a separate migration connection.
- `npm run test:saas`: browser and API checks using a migrated isolated test database and local mail outbox.
- `npm run db:seed`: create or reuse a local email-verified account and its development workspace using `DEV_LOGIN_*` settings.
- `npm run db:check`: verify server-only PostgreSQL access.
- Static production hosting does not run the API; a separate Node process and reverse proxy are needed.
- `npm run build`: strict TypeScript, NestJS server output, and production Vite build.
- `npm run typecheck`: TypeScript validation.
- `npm run test:e2e`: Playwright; its temporary web server uses port 4181.
- `npm run preview`: serve the production build on port 4180.

See [ACTIVITY.md](../ACTIVITY.md) for the latest build, browser and runtime verification evidence.

The starter's preview was stopped at the user's request. Keep ports closed unless current work requires a local server and the current user/session instructions permit it.

## Next-project onboarding

When the new project is defined, record its purpose, users, data ownership, permissions, API/persistence choices, and real workflows here and in `.cursor/PRODUCT_SYSTEM_SCAN.md`. Replace dummy fixtures deliberately; do not infer business rules from demo labels or import source-project service assumptions.

## SaaS defaults

A verified account can create a workspace or accept an invitation addressed to its verified email. Workspace creation and owner membership are one transaction. Roles are Owner, Admin, and Member per workspace. Workspace locks serialize invitations, membership changes, and ownership transfer. The [implementation plan](../plan/2026-11-20-saas-foundation/PLAN.md) records the architecture and verification. Billing, domain modules, and production services are configured by each project.
