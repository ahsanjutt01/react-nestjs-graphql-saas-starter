import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { getMigrations } from 'better-auth/db/migration';
import { makeAuth } from '../src/auth/auth.ts';

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error('MIGRATION_DATABASE_URL is required.');
const database = new pg.Pool({ connectionString: url });
const client = await database.connect();
try {
  await client.query('SELECT pg_advisory_lock(912050210)');
  const auth = makeAuth(database, 'http://127.0.0.1:5180', 'schema-generation-only-not-used-for-auth');
  const migrations = await getMigrations(auth.options);
  await migrations.runMigrations();
  await client.query('BEGIN');
  await client.query('CREATE TABLE IF NOT EXISTS starter_migration (version integer PRIMARY KEY)');
  const applied = await client.query('SELECT 1 FROM starter_migration WHERE version = 1');
  if (!applied.rowCount) {
    await client.query(await readFile(new URL('../database/migrations/001-workspaces.sql', import.meta.url), 'utf8'));
    await client.query('INSERT INTO starter_migration VALUES (1)');
  }
  await client.query('GRANT USAGE ON SCHEMA public TO starter_runtime');
  await client.query('GRANT SELECT, INSERT, UPDATE, DELETE ON "user", "session", "account", "verification" TO starter_runtime');
  await client.query('COMMIT');
  console.log('SaaS schema is up to date.');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.query('SELECT pg_advisory_unlock(912050210)');
  client.release();
  await database.end();
}
