# Coding standards

Follow the canonical [repository instructions](../AGENTS.md), [workflow rules](../rules.md), and [repository memory](../docs/REPO_MEMORY.md). These standards apply across coding assistants; Cursor rules mirror the same requirements.

## TypeScript and boundaries

- Use strict TypeScript. Avoid `any`, broad type casts, and silencing type errors; prefer inferred types, explicit domain types, and `unknown` with validation at boundaries.
- Keep changes compatible with the current TypeScript/Vite configuration and package scripts. Do not introduce Next.js conventions into this React/Vite app.
- Search before implementing. Reuse existing components, utilities, hooks, types, and services. Extract a small abstraction only when behavior is actually shared and has a clear owner.
- Keep features focused. Do not add a backend, authentication, persistence stack, desktop shell, or another project's workspace dependencies unless the task requires it.

## Frontend

- Reusable primitives belong in `src/components/ui`; composed shared widgets in `src/components/shared`. Keep dashboard-specific UI in `src/components/dashboard` and future domain UI with its feature.
- Use semantic Tailwind tokens (`bg-card`, `text-foreground`, `border-border`, `text-primary`) so light and dark presets remain coherent. Reuse existing tokens and components before adding new styles.
- Branding, navigation, and routes have single owners: `src/config/app.ts`, `src/components/sidebar/sidebar-items.ts`, and `src/App.tsx`.
- Theme colors live in `src/index.css`; preset metadata and browser storage handling live in `src/hooks/use-theme-accent.ts`. Keep the pre-paint initializer in `index.html` aligned when changing theme IDs or storage.
- Preserve keyboard access, accessible names, focus behavior, responsive navigation, and useful loading/error/empty states.
- Keep fixtures in `src/data/dashboard-demo.ts` visibly marked as demo data. UI examples are not evidence of real users, payments, security, or live service health.

## APIs, data, and security

- When a real API is added, validate input/output boundaries, preserve permissions and data scope on the server, and keep a single source of truth for shared operations/types.
- Return only required fields/rows, bound lists, debounce frequent remote searches, and avoid N+1 and duplicate requests. Measure verified slow paths; do not speculate away correctness.
- Keep secrets out of client bundles, examples, logs, and Git. Do not infer a session/token-storage policy from the template's local appearance preferences.
- Preserve audit/transaction invariants if the next product introduces money or other sensitive state; document the actual design before implementing such flows.

## Execution and verification

- Read the startup documents and applicable logs before work. For identity/security changes, also read `.cursor/activities/authactivity.md`.
- Follow `rules.md` for dated plans. Templates live in `plan/templates/`; copy them into a dated task directory for substantial work.
- Complete authorized phases sequentially, verify and log progress, and avoid an extra approval gate after planning unless there is a real need.
- After code changes, run the production build and relevant automated checks. For changed frontend workflows, run affected Playwright coverage and an interactive browser pass when feasible; a Playwright pass does not imply a manual Chrome pass.
- Use the existing Playwright Chromium cache. Do not install a separate browser per task. Report blocked or skipped verification honestly.
- For documentation-only changes, validate references, instruction consistency, and any relevant rule metadata; do not start servers or rerun application checks without a reason.
- Record changes in `ACTIVITY.md`; record shared instruction/config changes in `rules.md` as well. Preserve prior entries.

This directory contains repository guidance. It does not install tools or copy accounts, credentials, personal settings, or runtime permissions.
