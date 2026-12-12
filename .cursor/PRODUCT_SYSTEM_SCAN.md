# Product and architecture scan

Read before major features or architectural changes. Keep aligned with [repository memory](../docs/REPO_MEMORY.md) and the current source. This is a fresh starter scan, not the source application's product history.

## 1. Current product

A reusable React/Vite dashboard starter. The starter provides independent SaaS workspaces, public signup, team invitations, and workspace-scoped permissions. Each project supplies its domain. Current pages demonstrate navigation, themes, shared controls, charts, and fictional dashboard data.

## 2. Source map

Web source paths are relative to `apps/frontend`. Backend code lives in `apps/backend`. Shared npm workspaces can be added under `packages/`.

- Entry/root: `src/main.tsx`, `src/App.tsx`.
- Layout: `src/components/layout/DashboardLayout.tsx`.
- Navigation: `src/components/sidebar/`; top bar: `src/components/site-header.tsx`.
- Shared primitives/widgets: `src/components/ui`, `src/components/shared`.
- Pages: `src/pages`; local demo fixtures: `src/data/dashboard-demo.ts`.
- Theme tokens: `src/index.css`; theme metadata: `src/hooks/use-theme-accent.ts`; pre-paint application: `index.html`.
- Browser checks: `e2e/`, `playwright.config.ts`.

## 3. Current flows

- Sign-in is the public entry point. An authenticated session opens the dashboard shell. Workspaces and team management are available from the sidebar. Signup, recovery, and invite acceptance have direct links.

- Dashboard: local period selector, summary cards, sales/collection trend, revenue mix, order search, top performers.
- Components: local dialog/form/toast examples, toggles, tabs, and a sample table.
- Navigation: desktop expansion/pin and mobile drawer.
- Theme selection: twelve presets persisted in this browser.
- Blank page and Settings are extension points. Workspaces is the account and team entry point.

## 4. Boundaries

The independent NestJS package in `apps/backend` runs an Express server on loopback and connects to local PostgreSQL `starter_db`. Apollo GraphQL serves workspace and team operations at `/api/graphql`. The frontend uses GraphQL for those operations and HTTP for Better Auth. Better Auth manages verified signup, login, recovery, and sessions. The workspace API checks membership and permissions and uses PostgreSQL row-level security. Signup creates the identity. Verified account holders can create a workspace with its first owner in one transaction, or accept an invitation into an existing workspace. Team management supports invitations, revocation, role changes, removal, and ownership transfer.

Demo currency, dates, people, and orders are fictional. Keep them separate from future tenant data.

## 5. Decisions for the next project

The [SaaS foundation plan](../plan/2026-11-20-saas-foundation/PLAN.md) records the implemented starter and its verification. Production SMTP, HTTPS, proxy limits, backups, monitoring, and any domain-specific capabilities depend on the new project.

Before substantial domain work, document product goals, user roles, primary workflows, data ownership, API/persistence design, deployment target, and acceptance checks. Keep appearance independent from authorization. Follow `rules.md` for large changes and preserve shared UI ownership.

## 6. Agent maintenance

Shared instructions: `AGENTS.md`; standards: `.codex/README.md`; Cursor entry points: `.cursor/rules/`; workflow: `rules.md`; memory: `docs/REPO_MEMORY.md`; change history: `ACTIVITY.md`; focused decisions: `.cursor/activities/`; planning templates: `plan/templates/`.

Update the relevant documents when verified product behavior or boundaries change. Current code and configuration take precedence over stale notes.
