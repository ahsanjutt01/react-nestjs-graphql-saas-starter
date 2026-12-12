# Repository instructions

These are the shared instructions for every coding assistant, including Codex, Cursor, and Claude Code. The root `AGENTS.md` is the canonical entry point. Platform-specific instructions may add relevant detail but must stay aligned; update affected entry points together when shared guidance changes.

Before changing files, read:

- [Coding standards](.codex/README.md).
- [Workflow rules](rules.md), [repository memory](docs/REPO_MEMORY.md), and [activity log](ACTIVITY.md).
- Every Markdown file in `.cursor/activities/`.
- The relevant `module-log.md` if an affected feature adds one.

Treat current source, configuration, and verified runtime behavior as authoritative when older notes disagree. The React/Vite web app lives in `apps/frontend` and the NestJS GraphQL API in `apps/backend`. The root npm workspace uses `apps/*` and `packages/*`. Follow the current boundaries in repository memory. Do not assume domain-specific tables, a database-backed dashboard, additional applications, or a desktop runtime exists.

In frontend guidance, paths such as `src/` and `index.html` are relative to `apps/frontend`. Add future mobile applications under `apps/` and reusable cross-app code under `packages/`.

Before adding behavior, look for existing components, hooks, utilities, types, and services to reuse or extend. Avoid copied implementations and premature abstractions. Keep reusable primitives in `src/components/ui`, composed shared widgets in `src/components/shared`, and feature-specific UI in its feature or component directory. Reuse semantic Tailwind tokens and the existing theme system; centralize genuinely reusable new styles.

Keep branding in `src/config/app.ts`, navigation in `src/components/sidebar/sidebar-items.ts`, and route registration in `src/App.tsx`. Keep demo fixtures separate from real application data. Do not introduce dependencies on another local repository.

For future API or database work, request only needed fields/rows, bound or paginate large lists, avoid duplicate requests and N+1 queries, preserve the project's eventual access scopes, and measure demonstrated slow paths before optimizing. Choose the next project's API and persistence architecture explicitly instead of inheriting one from the UI source project.

Follow the dated plan protocol in `rules.md` for large, cross-feature, security-sensitive, or significant data-changing work. Use the platform's Plan mode when available before implementation. Continue authorized implementation after planning without inventing approval gates; pause only for user-requested review, a real dependency, or an action requiring permission.

Read the relevant sections of [the product scan](.cursor/PRODUCT_SYSTEM_SCAN.md) before proposing major product or architectural changes. Update the scan and memory when confirmed boundaries or workflows change.

Follow the verification and activity-log rules in `rules.md`. Use Playwright for repeatable frontend checks and manually inspect affected flows in an interactive browser when available. Report exactly what ran and any limitations. Use local dummy data; respect the current session's computer-use authorization and tool restrictions. Starting/stopping unrelated projects or consequential external actions requires separate authorization.

Preserve unrelated user changes. Keep credentials, private business data, and personal tool settings out of this template.
