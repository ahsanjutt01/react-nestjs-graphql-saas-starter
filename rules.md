# Project workflow and activity rules

Canonical instructions: [AGENTS.md](AGENTS.md). Coding standards: [.codex/README.md](.codex/README.md). Current architecture: [docs/REPO_MEMORY.md](docs/REPO_MEMORY.md).

## Startup and sources of truth

Before edits, read the canonical instructions, coding standards, this file, repository memory, `ACTIVITY.md`, and every Markdown file in `.cursor/activities/`. Read relevant feature `module-log.md` files when present. Before major features, read the relevant sections of `.cursor/PRODUCT_SYSTEM_SCAN.md`.

Current source, configuration, and verified behavior take precedence over old notes. Update confirmed architectural decisions in memory and the product scan rather than leaving contradictory guidance.

## Dated plan protocol

For large features, cross-feature changes, a new backend/identity/persistence boundary, significant data migrations, or money/security-sensitive behavior, prepare a root-level `plan/YYYY-MM-DD-<short-name>/` before implementation.

Include `PLAN.md` and one dated `PHASE-##-YYYY-MM-DD.md` per planned phase. Cover the objective, current/target behavior, scope, risks, dependencies, verification gates, and completion evidence. Copy the reusable structures from [plan/README.md](plan/README.md) and `plan/templates/`.

Use the platform's Plan mode when available to prepare/update these artifacts before coding. If that mode is unavailable, create the written plan first and record the limitation; do not turn tool availability into an unnecessary user approval requirement. Routine small edits and documentation maintenance do not require a dated plan.

Planning does not add an approval gate. Continue authorized work through its phases; pause only for user-requested review, a real unresolved dependency, or an action requiring permission. Verify/log each phase before moving on and keep plan status accurate.

## Reuse, styles, and queries

Reuse existing code before adding components, hooks, utilities, types, or services. Shared primitives live in `src/components/ui`; shared composed widgets in `src/components/shared`; feature-specific code stays with its feature. Extend semantic theme tokens and shared components instead of duplicating CSS or controls.

For future remote queries, select only required data, paginate or bound lists, avoid N+1/duplicate requests, debounce high-frequency input, and preserve the actual permission/data scopes. Inspect and measure demonstrated slow queries before optimizing.

## Verification

- Code changes: run `npm run build` and relevant automated checks. `npm run typecheck` is available for focused type validation.
- Frontend workflow changes: run relevant `npm run test:e2e` coverage, check mobile and affected light/dark themes, and inspect/interact manually in a browser when current tools and permissions permit. Report manual and automated verification separately.
- Documentation-only changes: check references, project paths, metadata, and agreement across assistant instructions. App build/browser checks are not required when runtime behavior is untouched.
- Use the configured Playwright web server and shared browser cache. Stop servers started for verification when no longer needed; respect any user request to keep project ports closed. Never stop unrelated services.
- Report exact checks and results, including failures, blocked checks, and skipped manual verification. Do not invent passes.

## Activity logging

`ACTIVITY.md` is the canonical project change log, including frontend work. Add entries with:

- Date (`YYYY-MM-DD`) and task name.
- Summary and exact files or directories touched.
- Verification actually performed and any limitations.
- Next logical step, or an explicit completed state.

Also log shared instruction, workflow, infrastructure, and configuration changes in this file under a dated entry. Keep `.cursor/activities/` for focused decision history; consult `authactivity.md` for security/identity work and update it when relevant. If a substantial future feature needs a `module-log.md`, keep that log in its owning feature directory and add a short summary to `ACTIVITY.md`.

Preserve earlier entries. Do not copy business history, credentials, or assumptions from the repository that supplied the UI.

## 2026-11-14 — Shared agent workflow imported

- Summary: Adapted the source project's shared Codex/Cursor standards, planning, reuse, verification, memory, and activity-logging conventions to this standalone starter. All instruction entry points agree on the actual stack and paths.
- Files: `AGENTS.md`, `.codex/README.md`, `.cursor/rules/`, `.cursor/activities/`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, `docs/REPO_MEMORY.md`, `plan/`, `README.md`, `ACTIVITY.md`, `rules.md`.
- Verification: Instruction references, local paths, Cursor metadata, and consistency checked. Application source unchanged; no dev servers started.
- Next step: Update product goals and architecture notes when the next project is defined.

## 2026-11-20 — PostgreSQL infrastructure boundary

- Summary: User-authorized local PostgreSQL setup adds a minimal Node API and server-only environment configuration. Shared instructions, memory, product scan, and Cursor context now reflect the verified backend/database boundary.
- Files: `AGENTS.md`, `.cursor/rules/00-product-context.mdc`, `docs/REPO_MEMORY.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, `.cursor/activities/authactivity.md`, `README.md`, `server/`, package/TypeScript/Vite configuration, `plan/2026-11-20-postgresql/`, `ACTIVITY.md`, `rules.md`.
- Verification: Database SQL, connection command, HTTP/proxy checks, build, and 7 Playwright tests passed; details in `ACTIVITY.md`. No changes to existing application data or domain schema.
- Next step: Completed; domain/API access and production architecture remain future decisions.

## 2026-11-20 — SaaS starter boundary

- Updated canonical and Cursor guidance to reflect verified accounts, restricted database access, and workspace authorization. Added separate migration and isolated SaaS test workflows.
- Relevant files: `AGENTS.md`, `.cursor/rules/00-product-context.mdc`, `.cursor/rules/02-security.mdc`, `README.md`, `docs/REPO_MEMORY.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, package and environment configuration, and `ACTIVITY.md`.
- Verified local migration, runtime health, build and both Playwright suites. Use deployment-specific configuration for production.

## 2026-11-20 — Development sign-in card configuration

- Vite displays optional `DEV_LOGIN_*` settings for the seeded account in an interactive terminal on the configured local development origin. Keep actual values in ignored `.env`.
- Files: `vite.config.ts`, `.env.example`, `README.md`, and `ACTIVITY.md`. Build and terminal checks passed.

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
