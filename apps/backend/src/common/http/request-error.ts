import type { ServerResponse } from 'node:http';

export class RequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function writeRequestError(response: ServerResponse, error: unknown) {
  if (response.headersSent) {
    response.end();
    return;
  }
  const known = error instanceof RequestError;
  if (!known) console.error('SaaS request failed.');
  response.setHeader('Content-Type', 'application/json');
  response.writeHead(known ? error.status : 500)
    .end(JSON.stringify({ message: known ? error.message : 'Something went wrong.' }));
}
