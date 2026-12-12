import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.ts';
import { WorkspacesController } from './workspaces.controller.ts';
import { WorkspaceResolver } from './workspaces.resolver.ts';

@Module({
  imports: [AuthModule],
  controllers: [WorkspacesController],
  providers: [WorkspaceResolver],
})
export class WorkspacesModule {}
