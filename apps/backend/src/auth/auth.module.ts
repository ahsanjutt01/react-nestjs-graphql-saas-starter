import { Module } from '@nestjs/common';
import { configureSaas, SAAS } from './auth-session.ts';
import { AuthController } from './auth.controller.ts';

@Module({
  controllers: [AuthController],
  providers: [{ provide: SAAS, useFactory: configureSaas }],
  exports: [SAAS],
})
export class AuthModule {}
