import { All, Controller, Inject, Req, Res } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { requireSaasActor, SAAS } from '../auth/auth-session.ts';
import type { Saas } from '../auth/auth-session.ts';
import { RequestError, writeRequestError } from '../common/http/request-error.ts';
import { workspaceRequest } from './workspaces.service.ts';

@Controller('api')
export class WorkspacesController {
  constructor(@Inject(SAAS) private readonly saas: Saas) {}

  @All(['workspaces', 'workspaces/*path'])
  async compatibility(@Req() req: IncomingMessage, @Res() res: ServerResponse) {
    try {
      const saas = this.saas;
      if (!saas) throw new RequestError(503, 'SaaS is not configured. See setup instructions.');
      const actor = await requireSaasActor(saas, req);
      const path = req.url?.split('?')[0] ?? '';
      const result = await workspaceRequest(req, actor, path, saas.origin);
      res.setHeader('Content-Type', 'application/json');
      res.writeHead(200).end(JSON.stringify(result));
    } catch (error) {
      writeRequestError(res, error);
    }
  }
}
