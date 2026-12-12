export const workspaceSchema = /* GraphQL */ `
  enum WorkspaceRole {
    owner
    admin
    member
  }

  enum AssignableRole {
    admin
    member
  }

  type Workspace {
    id: ID!
    name: String!
    role: WorkspaceRole!
  }

  type Member {
    id: ID!
    name: String!
    email: String!
    role: WorkspaceRole!
  }

  type Invitation {
    id: ID!
    email: String!
    role: AssignableRole!
  }

  type WorkspaceTeam {
    role: WorkspaceRole!
    actorId: ID!
    members: [Member!]!
    invites: [Invitation!]!
  }

  type CreatedRecord {
    id: ID!
  }

  type MutationResult {
    ok: Boolean!
  }

  type Query {
    workspaces: [Workspace!]!
    workspaceTeam(workspaceId: ID!): WorkspaceTeam!
  }

  type Mutation {
    createWorkspace(name: String!): CreatedRecord!
    inviteMember(workspaceId: ID!, email: String!, role: AssignableRole!): CreatedRecord!
    acceptInvitation(workspaceId: ID!, token: String!): CreatedRecord!
    revokeInvitation(workspaceId: ID!, invitationId: ID!): MutationResult!
    updateMemberRole(workspaceId: ID!, memberId: ID!, role: AssignableRole!): MutationResult!
    removeMember(workspaceId: ID!, memberId: ID!): MutationResult!
    transferOwnership(workspaceId: ID!, memberId: ID!): MutationResult!
  }
`;
