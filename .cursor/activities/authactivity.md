# Identity and security activity

## 2026-11-14 — Starter baseline

- Summary: The starter has no real identity/session service, permission model, or backend. The workspace profile is static demonstration content. Theme/sidebar browser storage contains appearance preferences only.
- Files: Existing profile display in `src/components/nav-user.tsx` and branding in `src/config/app.ts`; guidance in `AGENTS.md`, `.codex/README.md`, `.cursor/rules/02-security.mdc`, and `docs/REPO_MEMORY.md`.
- Verification: Checked current app structure; no identity implementation was added by importing guidance.
- Next step: Document the next project's real users, authentication, authorization, data isolation, and session-storage choices before implementing those boundaries.

## 2026-11-20 — Server-only PostgreSQL boundary

- Summary: Added a loopback-only Node API with read-only database health checks. PostgreSQL configuration stays in ignored `.env`; no credentials are exposed to Vite/client code. No identity or permission model has been added.
- Files: `server/`, `.env.example`, `vite.config.ts`, architecture documentation.
- Verification: Live database check and HTTP 200/503/404/405 checks passed. There are no domain/write endpoints or application tables.
- Next step: Define domain permissions before exposing real data or deploying the API.

## 2026-11-20 — Future SaaS requirements

- Summary: Recorded the user's future SaaS direction: independent signup/workspaces and invited users with per-workspace permissions. Added a phased design covering identity, membership, authorization, tenant isolation, invitations, and regression verification. Proposed defaults remain unimplemented.
- Files: `plan/2026-11-20-saas-foundation/`, `docs/REPO_MEMORY.md`, `.cursor/PRODUCT_SYSTEM_SCAN.md`, `ACTIVITY.md`.
- Verification: Reviewed current server boundaries and primary OWASP/PostgreSQL guidance; documentation/link consistency checked. No database changes or runtime security claims.
- Next step: When implementing SaaS, begin Phase 01 authentication/email and executable security design, then migrations and flows.

## 2026-11-20 — SaaS identity and tenant access implemented

- Better Auth manages verified email, recovery, and database sessions. Workspace provisioning after verification lets invited users join without automatically creating a workspace.
- Tenant requests check current membership and capability. PostgreSQL row policies use a restricted runtime login and transaction-local scope. Ownership changes and invite acceptance serialize through the workspace lock.
- Verified with local PostgreSQL and isolated browser/API tests. Production email, edge rate limits, and restore rehearsal depend on the deployment.
