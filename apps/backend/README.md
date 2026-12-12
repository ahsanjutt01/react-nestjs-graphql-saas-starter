# Starter backend

NestJS, Express, Apollo GraphQL, Better Auth, and PostgreSQL. This backend is an npm workspace. Install dependencies from the [repository root](../../README.md) using `npm ci`.

```text
apps/backend/
├── nest-cli.json
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── database/
│   └── migrations/
├── scripts/
└── src/
    ├── main.ts
    ├── app.module.ts
    ├── auth/
    ├── workspaces/
    ├── health/
    ├── common/
    └── config/
```

Add a feature folder under `src/` with its Nest module, service, resolver, and any inputs or models the feature needs. The workspace module shows how to put GraphQL schema and resolvers beside the service. Apollo configuration lives in `src/config/graphql.config.ts`. Keep database, email, and shared HTTP utilities under `src/common/`.

Run `npm run start:dev` here or `npm run dev:api` from the root. Use `npm run build` here to compile to `dist/`, then `npm start`. The API listens at `127.0.0.1:5182` by default and serves GraphQL at `/api/graphql`, Better Auth at `/api/auth/*`, and readiness at `/api/health`. The isolated [SaaS tests](../../e2e/saas/) exercise this package through the frontend proxy.

Commands load the root `.env` and optionally a backend-local `.env`. Backend-local values take precedence over the root file, with exported shell settings taking precedence over both. See [the example settings](.env.example). If overriding the API port or auth origin, configure the same values for the frontend proxy in the root environment. Relative `MAIL_OUTBOX` paths resolve from this directory when using package commands.

Run `npm run db:migrate` with a separate `MIGRATION_DATABASE_URL` for schema setup and `npm run db:check` to verify the runtime connection. Keep environment files private.

For a verified development account, run `npm run db:seed` after migrating. See [Seed a dev login](../../README.md#seed-a-dev-login) for the environment settings and sign-in steps.
