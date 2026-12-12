import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AuthModule } from './auth/auth.module.ts';
import { DatabaseModule } from './common/database/database.module.ts';
import { graphqlConfig } from './config/graphql.config.ts';
import { HealthController } from './health/health.controller.ts';
import { WorkspacesModule } from './workspaces/workspaces.module.ts';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    WorkspacesModule,
    GraphQLModule.forRoot(graphqlConfig),
  ],
  controllers: [HealthController],
})
export class AppModule {}
