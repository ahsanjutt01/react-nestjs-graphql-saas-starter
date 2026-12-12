import { randomUUID } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';
import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

const origin = 'http://127.0.0.1:14181';
const password = 'StarterExample!1234';
const headers = { origin };

async function mail(to: string, subject: string) {
  const path = process.env.MAIL_OUTBOX!;
  let link: string | undefined;
  await expect.poll(async () => {
    for (const file of await readdir(path).catch(() => [])) {
      const message = JSON.parse(await readFile(path + '/' + file, 'utf8'));
      if (message.to === to && message.subject === subject) link = message.url;
    }
    return link;
  }).toBeTruthy();
  return link!;
}

async function graphql(api: APIRequestContext, query: string, variables: object = {}, requestOrigin = origin) {
  const response = await api.post('/api/graphql', { headers: { origin: requestOrigin }, data: { query, variables } });
  return response.json();
}

async function createAccount(api: APIRequestContext, email: string, name: string) {
  const signUp = await api.post('/api/auth/sign-up/email', { headers, data: { email, name, password, callbackURL: origin + '/workspaces' } });
  expect(signUp.ok()).toBeTruthy();
  await api.get(await mail(email, 'Verify your email'));
  expect((await api.post('/api/auth/sign-in/email', { headers, data: { email, password } })).ok()).toBeTruthy();
}

test('verified signup, workspace isolation, invitations, membership and recovery', async ({ page, playwright }) => {
  const slug = randomUUID();
  const owner = 'owner-' + slug + '@example.test';
  const invited = 'member-' + slug + '@example.test';
  await page.setViewportSize({ width: 390, height: 844 });
  const other = await playwright.request.newContext({ baseURL: origin });
  try {
    await page.goto(origin.replace('127.0.0.1', 'localhost'));
    await expect(page).toHaveURL(origin + '/signin');
    await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Main navigation' })).toHaveCount(0);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/signin$/);
    await page.getByRole('link', { name: 'Create account' }).click();
    await page.getByLabel('Name', { exact: true }).fill('Workspace Owner');
    await page.getByLabel('Email', { exact: true }).fill(owner);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByRole('status')).toContainText('Check your email');
    const ownerApi = page.request;
    expect((await ownerApi.get('/api/workspaces')).status()).toBe(401);
    const unauthenticated = await graphql(ownerApi, '{ workspaces { id } }');
    expect(unauthenticated.errors[0].extensions.code).toBe('UNAUTHENTICATED');
    const blocked = await ownerApi.post('/api/auth/sign-in/email', { headers, data: { email: owner, password, callbackURL: origin + '/signin' } });
    expect(blocked.status()).toBe(403);
    await page.goto(await mail(owner, 'Verify your email'));
    await page.getByLabel('Email', { exact: true }).fill(owner);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await page.goto('/workspaces');
    await page.getByLabel('Workspace name').fill('Acme');
    await page.getByRole('button', { name: 'Create workspace' }).click();
    await expect(page.getByText('Acme team')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: 'Theme', exact: true }).click();
    await page.getByRole('menuitem').filter({ hasText: 'Light Cyan' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect(page.getByText('Acme team')).toBeVisible();
    const [workspace] = await (await ownerApi.get('/api/workspaces')).json();
    const base = '/api/workspaces/' + workspace.id;
    const all = '{ workspaces { id } }';
    expect((await graphql(ownerApi, all)).data.workspaces).toEqual([{ id: workspace.id }]);
    expect((await graphql(ownerApi, all, {}, 'https://other.example')).errors[0].extensions.code).toBe('FORBIDDEN');
    const multiple = await graphql(ownerApi, '{ a: workspaces { id } b: workspaces { id } }');
    expect(multiple.errors[0].extensions.code).toBe('GRAPHQL_VALIDATION_FAILED');
    await createAccount(other, invited, 'Team Member');
    const created = await other.post('/api/workspaces', { headers, data: { name: 'Independent' } });
    expect(created.ok()).toBeTruthy();
    const independent = await created.json();
    const readTeam = 'query ($workspaceId: ID!) { workspaceTeam(workspaceId: $workspaceId) { role } }';
    const crossTenant = await graphql(other, readTeam, { workspaceId: workspace.id });
    expect(crossTenant.errors[0].extensions.code).toBe('NOT_FOUND');
    const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await db.connect();
    try {
      expect((await db.query('SELECT id FROM starter_workspace')).rows).toEqual([]);
      for (const id of [workspace.id, independent.id]) {
        await db.query('BEGIN');
        await db.query("SELECT set_config('starter.workspace', $1, true)", [id]);
        expect((await db.query('SELECT id FROM starter_workspace')).rows).toEqual([{ id }]);
        await db.query('COMMIT');
        expect((await db.query('SELECT id FROM starter_workspace')).rows).toEqual([]);
      }
    } finally { await db.end(); }
    for (const response of await Promise.all([
      other.get(base + '/team'),
      other.post(base + '/invites', { headers, data: { email: owner, role: 'member' } }),
      ownerApi.get('/api/workspaces/' + independent.id + '/team'),
    ])) expect(response.status()).toBe(404);
    expect((await ownerApi.post(base + '/invites', { headers: { origin: 'https://other.example' }, data: { email: invited, role: 'member' } })).status()).toBe(403);

    await page.getByLabel('Invite by email').fill(invited);
    await page.getByRole('button', { name: 'Send invitation' }).click();
    await expect(page.getByText('Pending invitations')).toBeVisible();
    const link = new URL(await mail(invited, 'You were invited to a workspace'));
    const token = new URLSearchParams(link.hash.slice(1)).get('token');
    const accept = (api: APIRequestContext) => graphql(api,
      'mutation ($workspaceId: ID!, $token: String!) { acceptInvitation(workspaceId: $workspaceId, token: $token) { id } }',
      { workspaceId: workspace.id, token },
    );
    expect((await accept(ownerApi)).errors[0].extensions.code).toBe('NOT_FOUND');
    const outcomes = await Promise.all([accept(other), accept(other)]);
    expect(outcomes.filter(result => result.data?.acceptInvitation?.id === workspace.id)).toHaveLength(1);
    expect(outcomes.filter(result => result.errors?.[0].extensions.code === 'NOT_FOUND')).toHaveLength(1);
    const team = await (await other.get(base + '/team')).json();
    expect(team.role).toBe('member');
    expect(team.invites).toEqual([]);
    expect((await other.post(base + '/invites', { headers, data: { email: owner, role: 'member' } })).status()).toBe(403);
    expect((await ownerApi.delete(base + '/members/' + workspaceOwner(team), { headers })).status()).toBe(403);
    expect((await ownerApi.patch(base + '/members/' + team.actorId, { headers, data: { role: 'admin' } })).ok()).toBeTruthy();
    expect((await (await other.get(base + '/team')).json()).role).toBe('admin');
    expect((await ownerApi.delete(base + '/members/' + team.actorId, { headers })).ok()).toBeTruthy();
    expect((await other.get(base + '/team')).status()).toBe(404);

    const issue = () => ownerApi.post(base + '/invites', { headers, data: { email: invited, role: 'member' } });
    const revoked = await issue();
    expect(revoked.ok()).toBeTruthy();
    const revokedId = (await revoked.json()).id;
    expect((await ownerApi.delete(base + '/invites/' + revokedId, { headers })).ok()).toBeTruthy();
    expect((await ownerApi.get(base + '/team')).ok()).toBeTruthy();

    const newInvite = await issue();
    expect(newInvite.ok()).toBeTruthy();
    const mails = await readdir(process.env.MAIL_OUTBOX!);
    const invites = (await Promise.all(mails.map(async file => JSON.parse(
      await readFile(process.env.MAIL_OUTBOX! + '/' + file, 'utf8'),
    )))).filter(message => message.to === invited && message.subject === 'You were invited to a workspace');
    const results = await Promise.all(invites.map(message => {
      const token = new URLSearchParams(new URL(message.url).hash.slice(1)).get('token');
      return other.post(base + '/accept', { headers, data: { token } });
    }));
    expect(results.map(response => response.status()).sort()).toEqual([200, 404, 404]);
    const transfers = await Promise.all([0, 1].map(() =>
      ownerApi.post(base + '/transfer/' + team.actorId, { headers, data: {} }),
    ));
    expect(transfers.map(response => response.status()).sort()).toEqual([200, 403]);
    expect((await (await other.get(base + '/team')).json()).role).toBe('owner');

    await page.goto('/forgot-password');
    await page.getByLabel('Email', { exact: true }).fill(owner);
    await page.getByRole('button', { name: 'Request password reset' }).click();
    await page.goto(await mail(owner, 'Reset your password'));
    await page.getByLabel('Password', { exact: true }).fill(password + 'new');
    await page.getByRole('button', { name: 'Set new password' }).click();
    await expect(page.getByRole('status')).toContainText('Password updated');
    expect((await ownerApi.get('/api/workspaces')).status()).toBe(401);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/signin$/);
  } finally { await other.dispose(); }
});

function workspaceOwner(team: { members: { id: string; role: string }[] }) {
  return team.members.find(member => member.role === 'owner')!.id;
}
