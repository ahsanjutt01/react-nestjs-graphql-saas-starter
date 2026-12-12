import { All, Controller, Inject, Req, Res } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { RequestError, writeRequestError } from '../common/http/request-error.ts';
import { SAAS } from './auth-session.ts';
import type { Saas } from './auth-session.ts';

@Controller('api')
export class AuthController {
  constructor(@Inject(SAAS) private readonly saas: Saas) {}

  @All('auth/*path')
  async auth(@Req() req: IncomingMessage, @Res() res: ServerResponse) {
    try {
      if (!this.saas) throw new RequestError(503, 'SaaS is not configured. See setup instructions.');
      // Trust the direct socket, not a header supplied by the caller.
      req.headers['x-starter-client-ip'] = req.socket.remoteAddress;
      await this.saas.handler(req, res);
    } catch (error) {
      writeRequestError(res, error);
    }
  }
}
