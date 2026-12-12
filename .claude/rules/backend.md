---
paths:
  - "apps/backend/**/*"
---

# Backend workspace

Use the shared instructions in [AGENTS.md](../../AGENTS.md) and local commands in [the backend guide](../../apps/backend/README.md).

- Put GraphQL schema, resolver, and feature logic in the owning NestJS module. Use the existing Workspaces module as a reference.
- Verify the current session and workspace permission on the server. Keep tenant database access scoped to a transaction and run the API using the restricted database role.
- Run schema and SaaS integration checks against a disposable database. Keep migration credentials separate from the runtime login.
