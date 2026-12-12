---
paths:
  - "apps/frontend/**/*"
---

# Frontend workspace

Use the web conventions in [the shared instructions](../../AGENTS.md) and [coding standards](../../.codex/README.md). Frontend paths in those documents are relative to `apps/frontend`.

- Keep branding, routes, and sidebar entries in their existing files.
- Reuse the existing UI primitives and semantic theme tokens. When changing presets, keep the stylesheet, theme hook, and HTML initializer aligned.
- Run the frontend suite from the root with `npm run test:e2e`. Use the separate SaaS suite for changes that affect the live sign-in or workspace flow.
