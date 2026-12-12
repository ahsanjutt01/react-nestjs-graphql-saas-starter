import { randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { passwordLimits } from '../src/auth/auth.ts';
import { pool } from '../src/common/database/database.ts';
import { insertOwnedWorkspace } from '../src/workspaces/workspaces.service.ts';

class SeedError extends Error {}

function seedSettings() {
  const url = new URL(process.env.DATABASE_URL!);
  if (process.env.NODE_ENV === 'production' ||
      !['postgres:', 'postgresql:'].includes(url.protocol) ||
      !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
      ['host', 'hostaddr', 'service'].some(key => url.searchParams.has(key))) {
    throw new SeedError('Development seeding requires a local PostgreSQL URL and cannot run in production.');
  }
  const email = process.env.DEV_LOGIN_EMAIL?.trim().toLowerCase() ?? '';
  const password = process.env.DEV_LOGIN_PASSWORD ?? '';
  const workspace = process.env.DEV_SEED_WORKSPACE?.trim() || 'Dev Workspace';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new SeedError('Set DEV_LOGIN_EMAIL to a valid test email in your local .env.');
  }
  const { minPasswordLength, maxPasswordLength } = passwordLimits;
  if (password.length < minPasswordLength || password.length > maxPasswordLength) {
    throw new SeedError(`Set DEV_LOGIN_PASSWORD to a local test password of ${minPasswordLength}–${maxPasswordLength} characters.`);
  }
  if (workspace.length > 100) throw new SeedError('DEV_SEED_WORKSPACE must be at most 100 characters.');
  return { email, password, workspace };
}

async function seed() {
  const { email, password, workspace } = seedSettings();
  const db = await pool.connect();
  let discard = false;
  try {
    await db.query('BEGIN');
    await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', ['starter-dev-seed:' + email]);

    const { rows: [existing] } = await db.query<{ id: string }>(
      'SELECT id FROM "user" WHERE email=$1 FOR UPDATE', [email],
    );
    const id = existing?.id ?? randomUUID();
    if (existing) {
      const { rows: [account] } = await db.query<{ password: string | null }>(
        'SELECT password FROM "account" WHERE "userId"=$1 AND "providerId"=\'credential\' FOR UPDATE', [id],
      );
      if (!account?.password || !await verifyPassword({ hash: account.password, password })) {
        throw new SeedError('This email already exists with different credentials. Use its current password or choose another test email.');
      }
      await db.query('UPDATE "user" SET "emailVerified"=true, "updatedAt"=now() WHERE id=$1 AND NOT "emailVerified"', [id]);
    } else {
      await db.query(
        'INSERT INTO "user" (id,name,email,"emailVerified","createdAt","updatedAt") VALUES ($1,$2,$3,true,now(),now())',
        [id,'Dev Tester',email],
      );
      await db.query(
        `INSERT INTO "account" (id,"accountId","providerId","userId",password,"createdAt","updatedAt")
         VALUES ($1,$2,'credential',$2,$3,now(),now())`,
        [randomUUID(),id,await hashPassword(password)],
      );
    }

    await db.query("SELECT set_config('starter.actor',$1,true)", [id]);
    const owned = await db.query(
      `SELECT w.id FROM starter_workspace w JOIN starter_member m ON m.workspace_id=w.id
       WHERE w.name=$1 AND m.user_id=$2 AND m.role='owner' LIMIT 1`,
      [workspace,id],
    );
    if (!owned.rowCount) {
      const workspaceId = randomUUID();
      await db.query("SELECT set_config('starter.workspace',$1,true)", [workspaceId]);
      await insertOwnedWorkspace(db, workspaceId, { id, email }, workspace);
    }
    await db.query('COMMIT');
  } catch (error) {
    try { await db.query('ROLLBACK'); } catch { discard = true; }
    throw error;
  } finally {
    db.release(discard);
  }
  console.log(`Verified dev login ready: ${email} · ${workspace} (Owner).`);
  console.log('Sign in with the password from DEV_LOGIN_PASSWORD.');
}

try {
  await seed();
} catch (error) {
  console.error(error instanceof SeedError ? error.message : 'Unable to seed the dev account. Check DATABASE_URL and run npm run db:migrate first.');
  process.exitCode = 1;
} finally {
  await pool.end();
}
