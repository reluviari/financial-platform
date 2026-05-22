import type { IncomingMessage, ServerResponse } from 'node:http';
import { correlationMiddleware, getOrCreateCorrelationId, CORRELATION_HEADER } from './correlation';

describe('correlation', () => {
  it('reuses incoming correlation id', () => {
    const req = { headers: { [CORRELATION_HEADER]: 'abc-123' } } as unknown as IncomingMessage;
    expect(getOrCreateCorrelationId(req)).toBe('abc-123');
  });

  it('generates a new correlation id when missing', () => {
    const req = { headers: {} } as unknown as IncomingMessage;
    const id = getOrCreateCorrelationId(req);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('sets correlation id on req and response header', () => {
    const headers: Record<string, string | string[]> = {};
    const req = { headers: {} } as unknown as IncomingMessage & { correlationId?: string };
    const res = {
      setHeader: (name: string, value: string) => {
        headers[name] = value;
      },
    } as unknown as ServerResponse;
    const next = jest.fn();
    correlationMiddleware(req, res, next);
    expect(req.correlationId).toBeTruthy();
    expect(headers[CORRELATION_HEADER]).toBe(req.correlationId);
    expect(next).toHaveBeenCalled();
  });
});
