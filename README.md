# Unified SaaS Starter

**A full-stack starting point for SaaS products with accounts, teams, and independent workspaces.**

Start with a themed React dashboard, sign-in and recovery, and a NestJS GraphQL API backed by PostgreSQL. Once it’s running, you can work on your first product feature using the account, workspace, and permission flows that are already in place.

[Quick start](#quick-start) · [Dev login](#seed-a-dev-login) · [Architecture](#repository-layout) · [Themes](#themes) · [AI agent setup](#working-with-codex-cursor-and-claude-code)

**Created by M. Ahsan Hameed** · [GitHub @ahsanjutt01](https://github.com/ahsanjutt01) · [ahsanh.com](https://ahsanh.com) · [Core Node Digital](https://corenodedigital.co.uk)

## What you get

| Ready to use | What it gives your project |
| --- | --- |
| **Web dashboard** | Responsive navigation, reusable UI components, a sample dashboard, and twelve light and dark theme presets |
| **Accounts and teams** | Email verification, sign-in, password recovery, and team invitations with Owner, Admin, and Member roles |
| **Workspace isolation** | Server-side access checks and PostgreSQL row policies scoped to each workspace |
| **Developer workflow** | One npm install, independent web and API builds, local email capture, and browser tests |

## Repository layout

```text
apps/
  frontend/           React web app, theme system, and Vite configuration
  backend/            NestJS, GraphQL, authentication, and database migrations
packages/             Shared packages as you need them
e2e/                  Browser and API regression tests
docs/                 Repository architecture and decisions
plan/                 Project plans and verification records
```

The root [package.json](package.json) registers `apps/*` and `packages/*` as npm workspaces. Each application owns its dependencies and build configuration. One root lockfile keeps installs consistent across the repo.

| Area | Locked versions |
| --- | --- |
| Web | React 19.2.5, Vite 8.3.8, Tailwind CSS 4.3.5 |
| API | NestJS 12.6.0, Apollo Server 5.5.2, GraphQL 16.15.0 |
| Auth and data | Better Auth 1.7.27, PostgreSQL via node-postgres 8.23.1 |
| Tooling | Node.js 22.12+ required, TypeScript 6.0.3, Playwright 1.65.0 |

The [lockfile](package-lock.json) gives the exact dependency versions for each install.

## Quick start

**You’ll need Node.js 22.12+, npm, and a running local PostgreSQL server.**

### 1. Install dependencies

From the repository root:

```sh
npm ci
cp .env.example .env
```

### 2. Create the local database

In a local `psql` session connected to `postgres` as an administrator, create a database and a restricted API login. The role is created once per PostgreSQL cluster. Use a development password when prompted.

```sql
CREATE ROLE starter_runtime LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
\password starter_runtime
CREATE DATABASE starter_db;
```

### 3. Configure the app and run migrations

In `.env`, set `DATABASE_URL` to the `starter_runtime` connection string, using the password you set. URL-encode any special characters in the password. Set `AUTH_SECRET` to a fresh value from `openssl rand -hex 32`. The default browser origin is `http://127.0.0.1:5180`.

Run migrations as the database owner, then confirm that the API login can connect. Replace `YOUR_DB_OWNER` and add authentication details as needed for your local PostgreSQL setup.

```sh
MIGRATION_DATABASE_URL='postgresql://YOUR_DB_OWNER@127.0.0.1:5432/starter_db' npm run db:migrate
npm run db:check
```

### 4. Start the API and web app

Run these in two terminals from the root:

```sh
npm run dev:api   # NestJS on port 5182
npm run dev       # Vite on port 5180
```

Open [the app](http://127.0.0.1:5180/). Create an account and open its verification link from `.mail-outbox/`, or [seed a dev login](#seed-a-dev-login) to skip email verification locally. Sign in to reach the dashboard. Under **Workspaces**, create a workspace as its Owner and invite teammates as Admins or Members. The API checks permissions and PostgreSQL row policies scope workspace data.

The frontend proxies `/api` to NestJS. Workspace operations use `POST /api/graphql`, Better Auth handles `/api/auth/*`, and `GET /api/health` checks PostgreSQL readiness. See the [backend guide](apps/backend/README.md) for project commands. Before a production deployment, configure a shared HTTPS origin, SMTP, rate limits at the reverse proxy, and database backups. Keep real credentials and local mail files out of Git.

### Seed a dev login

After applying migrations, set these values in the root `.env`. Choose your own test password of at least 12 characters.

```dotenv
DEV_LOGIN_EMAIL=dev@example.test
DEV_LOGIN_PASSWORD="<your local test password>"
DEV_SEED_WORKSPACE="Dev Workspace"
DEV_LOGIN_WORKSPACE="Dev Workspace · Owner · Email verified"
```

From the root, run:

```sh
npm run db:seed
```

Open [Sign in](http://127.0.0.1:5180/signin) and enter the email and password from `.env`. The seed marks the email as verified and makes the account the Owner of its development workspace. Rerunning with the same settings reuses the account and workspace. If the email already uses a different password, the seed stops and leaves the account unchanged. This command targets local development PostgreSQL. The optional `DEV_LOGIN_WORKSPACE` setting labels the sign-in card printed by `npm run dev`.

## Customize your project

- Set the app name and branding in [app.ts](apps/frontend/src/config/app.ts) and the document title in [index.html](apps/frontend/index.html).
- Add routes in [App.tsx](apps/frontend/src/App.tsx) and sidebar entries in [sidebar-items.ts](apps/frontend/src/components/sidebar/sidebar-items.ts).
- Keep UI primitives in `apps/frontend/src/components/ui` and composed widgets in `apps/frontend/src/components/shared`. Replace the dashboard fixtures as you connect your own data.
- Put each backend feature in its own folder under `apps/backend/src`. Use the [workspace schema](apps/backend/src/workspaces/workspaces.schema.ts), resolver and service as examples.

### Themes

The theme picker applies one of twelve presets and saves that choice in the browser. Components use semantic tokens such as `bg-background`, `bg-card`, and `text-foreground`, which map to CSS variables for the active theme. Change preset colors in [index.css](apps/frontend/src/index.css). To add or rename a preset, update [use-theme-accent.ts](apps/frontend/src/hooks/use-theme-accent.ts) and keep the early initializer in [index.html](apps/frontend/index.html) aligned. That initializer applies the saved theme before the page renders. Check light and dark presets after changing shared colors.

### Web, mobile, and shared packages

The web app lives in `apps/frontend`. If the project needs a native app, add it under `apps/mobile` with its own package, build and release workflow. A native client needs its own session and transport design for the API. Web browser cookies alone don’t define how the native app signs in.

Use `packages/` when two or more apps need the same code. For example, share domain types, validation schemas, or calculation functions as a named workspace package. Keep browser-only components with the web app, device integrations with the mobile app, and database access and secrets in the backend.

## Working with Codex, Cursor, and Claude Code

Open the repository root in your preferred tool. [AGENTS.md](AGENTS.md) is the common starting point.

| Tool | Where to start |
| --- | --- |
| **Codex** | [AGENTS.md](AGENTS.md) and the [coding standards](.codex/README.md) |
| **Cursor** | [Project rules](.cursor/rules/) aligned with the shared instructions |
| **Claude Code** | [CLAUDE.md](CLAUDE.md) imports the shared instructions. [Scoped rules](.claude/rules/) apply to frontend and backend files. |

For a first task, try “Read the shared guidance and repository memory, then add a new dashboard page using the existing components.” Agents use [repository memory](docs/REPO_MEMORY.md) to understand the current app, follow the [planning and verification rules](rules.md), and record verified changes in [ACTIVITY.md](ACTIVITY.md). Keep shared instructions in `AGENTS.md` so updates reach each tool.

## Checks and builds

```sh
npm run typecheck
npm run build
npm run test:e2e
```

For a first-time Playwright setup, run `npx playwright install chromium`. The frontend suite mocks the account session. For `npm run test:saas`, set up a separate migrated database named `starter_saas_test` and supply its `DATABASE_URL`, a test `AUTH_SECRET`, and an absolute path to a disposable `MAIL_OUTBOX` in the command environment. Leave SMTP unset for the suite.

Build output goes to `apps/frontend/dist/` and `apps/backend/dist/`. For hosting, route `/api` to NestJS and non-asset frontend routes to the web app’s `index.html`.
