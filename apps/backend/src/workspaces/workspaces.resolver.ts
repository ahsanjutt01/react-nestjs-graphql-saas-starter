import { Inject } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import type { IncomingMessage } from 'node:http';
import { requireSaasActor, SAAS } from '../auth/auth-session.ts';
import type { Saas } from '../auth/auth-session.ts';
import { RequestError } from '../common/http/request-error.ts';
import { workspaceOperation } from './workspaces.service.ts';

const codes: Record<number, string> = {
  400: 'BAD_USER_INPUT',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  502: 'EMAIL_DELIVERY_FAILED',
  503: 'SERVICE_UNAVAILABLE',
};

type AssignableRole = 'admin' | 'member';

function workspacePath(workspaceId: string, action: string, target?: string) {
  const path = '/api/workspaces/' + encodeURIComponent(workspaceId) + '/' + action;
  return target === undefined ? path : path + '/' + encodeURIComponent(target);
}

@Resolver()
export class WorkspaceResolver {
  constructor(@Inject(SAAS) private readonly saas: Saas) {}

  private async execute(req: IncomingMessage, method: string, path: string, input: Record<string, unknown> = {}) {
    try {
      const saas = this.saas;
      if (!saas) throw new RequestError(503, 'SaaS is not configured. See setup instructions.');
      if (req.headers.origin !== saas.origin) throw new RequestError(403, 'Invalid request origin.');
      const actor = await requireSaasActor(saas, req);
      return await workspaceOperation(actor, path, method, input, saas.origin);
    } catch (error) {
      if (error instanceof RequestError) {
        throw new GraphQLError(error.message, { extensions: { code: codes[error.status] ?? 'INTERNAL_SERVER_ERROR' } });
      }
      console.error('Workspace GraphQL operation failed.');
      throw new GraphQLError('Something went wrong.', { extensions: { code: 'INTERNAL_SERVER_ERROR' } });
    }
  }

  @Query('workspaces')
  workspaces(@Context('req') req: IncomingMessage) {
    return this.execute(req, 'GET', '/api/workspaces');
  }

  @Query('workspaceTeam')
  workspaceTeam(@Context('req') req: IncomingMessage, @Args('workspaceId', { type: () => String }) workspaceId: string) {
    return this.execute(req, 'GET', workspacePath(workspaceId, 'team'));
  }

  @Mutation('createWorkspace')
  createWorkspace(@Context('req') req: IncomingMessage, @Args('name', { type: () => String }) name: string) {
    return this.execute(req, 'POST', '/api/workspaces', { name });
  }

  @Mutation('inviteMember')
  inviteMember(
    @Context('req') req: IncomingMessage,
    @Args('workspaceId', { type: () => String }) workspaceId: string,
    @Args('email', { type: () => String }) email: string,
    @Args('role', { type: () => String }) role: AssignableRole,
  ) {
    return this.execute(req, 'POST', workspacePath(workspaceId, 'invites'), { email, role });
  }

  @Mutation('acceptInvitation')
  acceptInvitation(
    @Context('req') req: IncomingMessage,
    @Args('workspaceId', { type: () => String }) workspaceId: string,
    @Args('token', { type: () => String }) token: string,
  ) {
    return this.execute(req, 'POST', workspacePath(workspaceId, 'accept'), { token });
  }

  @Mutation('revokeInvitation')
  revokeInvitation(
    @Context('req') req: IncomingMessage,
    @Args('workspaceId', { type: () => String }) workspaceId: string,
    @Args('invitationId', { type: () => String }) invitationId: string,
  ) {
    return this.execute(req, 'DELETE', workspacePath(workspaceId, 'invites', invitationId));
  }

  @Mutation('updateMemberRole')
  updateMemberRole(
    @Context('req') req: IncomingMessage,
    @Args('workspaceId', { type: () => String }) workspaceId: string,
    @Args('memberId', { type: () => String }) memberId: string,
    @Args('role', { type: () => String }) role: AssignableRole,
  ) {
    return this.execute(req, 'PATCH', workspacePath(workspaceId, 'members', memberId), { role });
  }

  @Mutation('removeMember')
  removeMember(
    @Context('req') req: IncomingMessage,
    @Args('workspaceId', { type: () => String }) workspaceId: string,
    @Args('memberId', { type: () => String }) memberId: string,
  ) {
    return this.execute(req, 'DELETE', workspacePath(workspaceId, 'members', memberId));
  }

  @Mutation('transferOwnership')
  transferOwnership(
    @Context('req') req: IncomingMessage,
    @Args('workspaceId', { type: () => String }) workspaceId: string,
    @Args('memberId', { type: () => String }) memberId: string,
  ) {
    return this.execute(req, 'POST', workspacePath(workspaceId, 'transfer', memberId));
  }
}
