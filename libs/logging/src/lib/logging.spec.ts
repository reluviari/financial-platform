import { buildLoggerParams } from './logging';

describe('logging', () => {
  it('builds logger params with redaction', () => {
    const params = buildLoggerParams({ serviceName: 'svc-x', isDevelopment: false });
    expect(params.pinoHttp).toBeDefined();
    const httpOpts = params.pinoHttp as Record<string, unknown>;
    const redact = httpOpts['redact'] as { paths: string[]; censor: string };
    expect(redact.paths).toContain('req.body.cpf');
    expect(redact.censor).toBe('[REDACTED]');
  });

  it('uses pino-pretty transport in development', () => {
    const params = buildLoggerParams({ serviceName: 'svc-x', isDevelopment: true });
    const httpOpts = params.pinoHttp as Record<string, unknown>;
    expect(httpOpts['transport']).toBeDefined();
  });
});
