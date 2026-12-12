import { All, Controller, Req, Res } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { checkDatabase } from '../common/database/database.ts';

@Controller('api')
export class HealthController {
  @All('health')
  async health(@Req() req: IncomingMessage, @Res() res: ServerResponse) {
    res.setHeader('Content-Type', 'application/json');
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      res.writeHead(405).end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }
    try {
      await checkDatabase();
      res.writeHead(200).end(JSON.stringify({ status: 'ok', database: 'connected' }));
    } catch {
      res.writeHead(503).end(JSON.stringify({ status: 'unavailable', database: 'disconnected' }));
    }
  }
}
