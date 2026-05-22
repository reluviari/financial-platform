import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const CORRELATION_HEADER = 'x-correlation-id';

export function getOrCreateCorrelationId(req: IncomingMessage): string {
  const incoming = req.headers[CORRELATION_HEADER];
  if (typeof incoming === 'string' && incoming.length > 0) {
    return incoming;
  }
  if (Array.isArray(incoming) && incoming[0]) {
    return incoming[0];
  }
  return randomUUID();
}

export function correlationMiddleware(
  req: IncomingMessage & { correlationId?: string },
  res: ServerResponse,
  next: () => void,
): void {
  const id = getOrCreateCorrelationId(req);
  req.correlationId = id;
  res.setHeader(CORRELATION_HEADER, id);
  next();
}
