import type { IncomingMessage } from 'node:http';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { pool } from '../common/database/database.ts';
import { makeAuth } from './auth.ts';
import { validateMailConfig } from '../common/mail/mail.ts';
import { RequestError } from '../common/http/request-error.ts';

export async function configureSaas() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') throw new Error('AUTH_SECRET is required in production.');
    return undefined;
  }
  const origin = new URL(process.env.AUTH_ORIGIN ?? 'http://127.0.0.1:5180');
  if (secret.length < 32 || (process.env.NODE_ENV === 'production' && origin.protocol !== 'https:')) {
    throw new Error('Use a random AUTH_SECRET of at least 32 characters and HTTPS in production.');
  }
  validateMailConfig();
  const runtime = await pool.query<{ safe: boolean }>(`
    SELECT current_user='starter_runtime' AND NOT rolsuper AND NOT rolbypassrls
      AND NOT EXISTS (
        SELECT 1 FROM pg_class WHERE oid IN
          ('starter_workspace'::regclass,'starter_member'::regclass,'starter_invite'::regclass,'starter_audit'::regclass)
          AND (pg_has_role(relowner, 'MEMBER') OR NOT relrowsecurity)
      ) AS safe FROM pg_roles WHERE rolname=current_user
  `);
  if (!runtime.rows[0]?.safe) throw new Error('Run SaaS migrations and configure the restricted starter_runtime database login.');
  const auth = makeAuth(pool, origin.origin, secret);
  return { auth, origin: origin.origin, handler: toNodeHandler(auth) };
}

export const SAAS = Symbol('SAAS');
export type Saas = Awaited<ReturnType<typeof configureSaas>>;

export async function requireSaasActor(saas: Saas, request: IncomingMessage) {
  if (!saas) throw new RequestError(503, 'SaaS is not configured. See setup instructions.');
  const session = await saas.auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
  if (!session?.user.emailVerified) throw new RequestError(401, 'Sign in with a verified email to continue.');
  return session.user;
}
