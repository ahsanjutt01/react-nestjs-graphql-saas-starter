import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { PoolClient } from 'pg';
import { pool } from '../common/database/database.ts';
import { sendLink } from '../common/mail/mail.ts';
import { RequestError } from '../common/http/request-error.ts';

type Role = 'owner' | 'admin' | 'member';
export type Actor = { id: string; email: string };
const capabilities = {
  owner: ['team.read', 'members.invite', 'members.manage', 'ownership.transfer'],
  admin: ['team.read', 'members.invite', 'members.manage'],
  member: ['team.read'],
} satisfies Record<Role, string[]>;
type Capability = typeof capabilities[Role][number];

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const digest = (token: string) => createHash('sha256').update(token).digest('hex');

async function body(request: IncomingMessage) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw new RequestError(415, 'Send JSON.');
  let data = '';
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    data += String(chunk);
    if (Buffer.byteLength(data) > 8192) throw new RequestError(413, 'Request too large.');
  }
  let value: unknown;
  try { value = JSON.parse(data); } catch { throw new RequestError(400, 'Invalid JSON.'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new RequestError(400, 'Expected a JSON object.');
  return value as Record<string, unknown>;
}

async function inWorkspace<T>(actor: Actor, workspaceId: string, run: (db: PoolClient) => Promise<T>) {
  const db = await pool.connect();
  let discard = false;
  try {
    await db.query('BEGIN');
    await db.query("SELECT set_config('starter.actor', $1, true), set_config('starter.workspace', $2, true)", [actor.id, workspaceId]);
    const result = await run(db);
    await db.query('COMMIT');
    return result;
  } catch (error) {
    try { await db.query('ROLLBACK'); } catch { discard = true; }
    throw error;
  } finally {
    db.release(discard);
  }
}

async function memberRole(db: PoolClient, id: string, actorId: string) {
  const { rows } = await db.query<{ role: Role }>('SELECT role FROM starter_member WHERE workspace_id=$1 AND user_id=$2', [id, actorId]);
  return rows[0]?.role;
}

function requireCapability(role: Role, capability: Capability) {
  if (!capabilities[role].includes(capability)) throw new RequestError(403, 'You do not have permission for this action.');
}

async function audit(db: PoolClient, id: string, actor: Actor, action: string, target: string) {
  await db.query('INSERT INTO starter_audit (id,workspace_id,actor_id,action,target) VALUES ($1,$2,$3,$4,$5)', [randomUUID(),id,actor.id,action,target]);
}

// Caller holds the transaction and sets the new workspace and actor scope.
export async function insertOwnedWorkspace(db: PoolClient, id: string, actor: Actor, name: string) {
  await db.query('INSERT INTO starter_workspace (id,name) VALUES ($1,$2)', [id,name]);
  await db.query("INSERT INTO starter_member VALUES ($1,$2,'owner')", [id,actor.id]);
  await audit(db,id,actor,'workspace.created',id);
}

async function lockWorkspace(db: PoolClient, id: string) {
  const result = await db.query('SELECT id FROM starter_workspace WHERE id=$1 FOR UPDATE', [id]);
  if (!result.rowCount) throw new RequestError(404, 'Workspace not found.');
}

function requestedRole(value: unknown) {
  if (value !== 'admin' && value !== 'member') throw new RequestError(400, 'Choose Admin or Member.');
  return value;
}

export async function workspaceRequest(request: IncomingMessage, actor: Actor, path: string, origin: string) {
  if (request.method !== 'GET' && request.headers.origin !== origin) throw new RequestError(403, 'Invalid request origin.');
  const method = request.method ?? '';
  const input = ['POST', 'PATCH'].includes(method) ? await body(request) : {};
  return workspaceOperation(actor, path, method, input, origin);
}

export async function workspaceOperation(
  actor: Actor,
  path: string,
  method: string,
  input: Record<string, unknown>,
  origin: string,
) {
  if (path === '/api/workspaces') {
    if (method === 'GET') {
      return inWorkspace(actor, '', async db => {
        const { rows } = await db.query(
          'SELECT w.id,w.name,m.role FROM starter_member m JOIN starter_workspace w ON w.id=m.workspace_id WHERE m.user_id=$1 ORDER BY w.created_at,w.id LIMIT 100',
          [actor.id],
        );
        return rows;
      });
    }
    if (method === 'POST') {
      const { name } = input;
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) throw new RequestError(400, 'Enter a workspace name up to 100 characters.');
      const id = randomUUID();
      return inWorkspace(actor, id, async db => {
        await insertOwnedWorkspace(db, id, actor, name.trim());
        return { id };
      });
    }
    throw new RequestError(405, 'Method not allowed.');
  }

  const [, , , id, action, target, extra] = path.split('/');
  if (!id || !uuid.test(id) || extra || !['team', 'invites', 'accept', 'members', 'transfer'].includes(action)) {
    throw new RequestError(404, 'Not found.');
  }

  if (action === 'accept' && !target && method === 'POST') {
    const { token } = input;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw new RequestError(400, 'Invalid invitation.');
    return inWorkspace(actor, id, async db => {
      const unavailable = () => new RequestError(404, 'Invitation is unavailable for this account.');
      // Validate the secret before taking the workspace write lock.
      const params = [id, digest(token), actor.email.toLowerCase()];
      const match = "workspace_id=$1 AND token_hash=$2 AND email=$3 AND status='pending' AND expires_at>now()";
      if (!(await db.query('SELECT 1 FROM starter_invite WHERE ' + match, params)).rowCount) throw unavailable();
      await lockWorkspace(db,id);
      const { rows } = await db.query<{ id: string; role: Role; inviter_id: string }>(
        "UPDATE starter_invite SET status='accepted' WHERE " + match + ' RETURNING id,role,inviter_id', params,
      );
      const invite = rows[0];
      if (!invite) throw unavailable();
      const inviter = await memberRole(db,id,invite.inviter_id);
      if (!inviter || inviter === 'member' || (invite.role === 'admin' && inviter !== 'owner')) throw unavailable();
      await db.query('INSERT INTO starter_member VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [id,actor.id,invite.role]);
      await audit(db,id,actor,'invite.accepted',invite.id);
      return { id };
    });
  }

  const pending = await inWorkspace(actor, id, async db => {
    if (!await memberRole(db,id,actor.id)) throw new RequestError(404, 'Workspace not found.');
    if (method !== 'GET') await lockWorkspace(db,id);
    const role = await memberRole(db,id,actor.id);
    if (!role) throw new RequestError(404, 'Workspace not found.');
    if (action === 'team' && !target && method === 'GET') {
      requireCapability(role,'team.read');
      const { rows: members } = await db.query(
        'SELECT m.user_id AS id,u.name,u.email,m.role FROM starter_member m JOIN "user" u ON u.id=m.user_id WHERE m.workspace_id=$1 ORDER BY u.name,u.id LIMIT 100', [id],
      );
      const invites = role === 'member' ? [] : (await db.query(
        "SELECT id,email,role,expires_at FROM starter_invite WHERE workspace_id=$1 AND status='pending' AND expires_at>now() ORDER BY expires_at,id LIMIT 100", [id],
      )).rows;
      return { result: { role, actorId: actor.id, members, invites } };
    }
    if (action === 'invites' && !target && method === 'POST') {
      requireCapability(role,'members.invite');
      const assigned = requestedRole(input.role);
      if (assigned === 'admin' && role !== 'owner') throw new RequestError(403, 'Only an owner can invite an admin.');
      const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new RequestError(400, 'Enter a valid email address.');
      const token = randomBytes(32).toString('hex');
      const inviteId = randomUUID();
      await db.query('INSERT INTO starter_invite (workspace_id,id,email,role,inviter_id,token_hash) VALUES ($1,$2,$3,$4,$5,$6)', [id,inviteId,email,assigned,actor.id,digest(token)]);
      await audit(db,id,actor,'invite.created',inviteId);
      return { result: { id: inviteId }, email, token };
    }
    if (action === 'invites' && target && uuid.test(target) && method === 'DELETE') {
      requireCapability(role,'members.invite');
      const changed = await db.query("UPDATE starter_invite SET status='revoked' WHERE workspace_id=$1 AND id=$2 AND status='pending' AND ($3='owner' OR role='member')", [id,target,role]);
      if (!changed.rowCount) throw new RequestError(404, 'Invitation not found.');
      await audit(db,id,actor,'invite.revoked',target);
      return { result: { ok: true } };
    }
    if (action === 'members' && target && ['PATCH','DELETE'].includes(method)) {
      requireCapability(role,'members.manage');
      const existing = await memberRole(db,id,target);
      if (!existing) throw new RequestError(404, 'Member not found.');
      if (existing === 'owner' || (existing === 'admin' && role !== 'owner')) throw new RequestError(403, 'You cannot manage this member.');
      if (method === 'DELETE') {
        await db.query('DELETE FROM starter_member WHERE workspace_id=$1 AND user_id=$2', [id,target]);
        await audit(db,id,actor,'member.removed',target);
      } else {
        const assigned = requestedRole(input.role);
        if (assigned === 'admin' && role !== 'owner') throw new RequestError(403, 'Only an owner can assign Admin.');
        await db.query('UPDATE starter_member SET role=$3 WHERE workspace_id=$1 AND user_id=$2', [id,target,assigned]);
        await audit(db,id,actor,'member.role_changed',target);
      }
      return { result: { ok: true } };
    }
    if (action === 'transfer' && target && method === 'POST') {
      requireCapability(role,'ownership.transfer');
      if (target === actor.id || !await memberRole(db,id,target)) throw new RequestError(400, 'Choose another workspace member.');
      await db.query("UPDATE starter_member SET role=CASE WHEN user_id=$2 THEN 'owner' ELSE 'admin' END WHERE workspace_id=$1 AND user_id IN ($2,$3)", [id,target,actor.id]);
      await audit(db,id,actor,'ownership.transferred',target);
      return { result: { ok: true } };
    }
    throw new RequestError(404, 'Not found.');
  });
  if (pending.email && pending.token) {
    try {
      await sendLink(pending.email, 'You were invited to a workspace', origin + '/join#' + new URLSearchParams({ workspace: id, token: pending.token }));
    } catch {
      throw new RequestError(502, 'Invitation was created, but email delivery failed. Revoke it before retrying.');
    }
  }
  return pending.result;
}
