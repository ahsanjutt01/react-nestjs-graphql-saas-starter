import { Module } from '@nestjs/common';
import { pool } from './database.ts';

@Module({
  providers: [{
    provide: 'DATABASE_LIFECYCLE',
    useValue: { onApplicationShutdown: () => pool.end() },
  }],
})
export class DatabaseModule {}
