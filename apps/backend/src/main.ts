import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { json } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.ts';

const port = Number(process.env.API_PORT ?? 5182);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('API_PORT must be an integer between 1 and 65535.');
}

// Better Auth and the legacy API read the original stream. Parse JSON only for GraphQL.
const app = await NestFactory.create(AppModule, { bodyParser: false, abortOnError: false });
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});
app.use('/api/graphql', json({ limit: '16kb' }));
app.enableShutdownHooks();

try {
  await app.listen(port, '127.0.0.1');
  console.log(`Local NestJS API listening at http://127.0.0.1:${port}`);
} catch (error) {
  await app.close();
  throw error;
}
