export async function api<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message ?? data?.errors?.[0]?.message ?? 'The request failed. Try again.');
  return data as T;
}

export type Role = 'owner' | 'admin' | 'member';
export type Workspace = { id: string; name: string; role: Role };
export type Team = {
  role: Role;
  actorId: string;
  members: { id: string; name: string; email: string; role: Role }[];
  invites: { id: string; email: string; role: Role }[];
};

export type Session = { user: { name: string; email: string; emailVerified: boolean } } | null;

async function graphql<T>(query: string, variables: object = {}): Promise<T> {
  const result = await api<{ data?: T; errors?: { message: string }[] }>(
    '/api/graphql', 'POST', { query, variables },
  );
  if (result.errors?.length) throw new Error(result.errors[0].message);
  if (!result.data) throw new Error('The server did not return data. Try again.');
  return result.data;
}

type AssignableRole = Exclude<Role, 'owner'>;
type RecordId = { id: string };
type MutationResult = { ok: boolean };

export const workspacesApi = {
  async list() {
    const result = await graphql<{ workspaces: Workspace[] }>('{ workspaces { id name role } }');
    return result.workspaces;
  },
  async team(workspaceId: string) {
    const result = await graphql<{ workspaceTeam: Team }>(
      'query ($workspaceId: ID!) { workspaceTeam(workspaceId: $workspaceId) { role actorId members { id name email role } invites { id email role } } }',
      { workspaceId },
    );
    return result.workspaceTeam;
  },
  async create(name: string) {
    const result = await graphql<{ createWorkspace: RecordId }>(
      'mutation ($name: String!) { createWorkspace(name: $name) { id } }', { name },
    );
    return result.createWorkspace;
  },
  invite(workspaceId: string, email: string, role: AssignableRole) {
    return graphql<{ inviteMember: RecordId }>(
      'mutation ($workspaceId: ID!, $email: String!, $role: AssignableRole!) { inviteMember(workspaceId: $workspaceId, email: $email, role: $role) { id } }',
      { workspaceId, email, role },
    );
  },
  async accept(workspaceId: string, token: string) {
    const result = await graphql<{ acceptInvitation: RecordId }>(
      'mutation ($workspaceId: ID!, $token: String!) { acceptInvitation(workspaceId: $workspaceId, token: $token) { id } }',
      { workspaceId, token },
    );
    return result.acceptInvitation;
  },
  revoke(workspaceId: string, invitationId: string) {
    return graphql<{ revokeInvitation: MutationResult }>(
      'mutation ($workspaceId: ID!, $invitationId: ID!) { revokeInvitation(workspaceId: $workspaceId, invitationId: $invitationId) { ok } }',
      { workspaceId, invitationId },
    );
  },
  updateRole(workspaceId: string, memberId: string, role: AssignableRole) {
    return graphql<{ updateMemberRole: MutationResult }>(
      'mutation ($workspaceId: ID!, $memberId: ID!, $role: AssignableRole!) { updateMemberRole(workspaceId: $workspaceId, memberId: $memberId, role: $role) { ok } }',
      { workspaceId, memberId, role },
    );
  },
  remove(workspaceId: string, memberId: string) {
    return graphql<{ removeMember: MutationResult }>(
      'mutation ($workspaceId: ID!, $memberId: ID!) { removeMember(workspaceId: $workspaceId, memberId: $memberId) { ok } }',
      { workspaceId, memberId },
    );
  },
  transfer(workspaceId: string, memberId: string) {
    return graphql<{ transferOwnership: MutationResult }>(
      'mutation ($workspaceId: ID!, $memberId: ID!) { transferOwnership(workspaceId: $workspaceId, memberId: $memberId) { ok } }',
      { workspaceId, memberId },
    );
  },
};
