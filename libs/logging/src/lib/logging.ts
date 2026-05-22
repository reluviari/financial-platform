import { LoggerModule } from 'nestjs-pino';
import type { Params } from 'nestjs-pino';
import { CORRELATION_HEADER } from '@platform/correlation';

export interface PlatformLoggerOptions {
  serviceName: string;
  level?: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';
  isDevelopment?: boolean;
}

export function buildLoggerParams(opts: PlatformLoggerOptions): Params {
  const isDev = opts.isDevelopment ?? process.env['NODE_ENV'] !== 'production';
  return {
    pinoHttp: {
      name: opts.serviceName,
      level: opts.level ?? process.env['LOG_LEVEL'] ?? 'info',
      customProps: (req) => ({
        correlationId: (req as unknown as { correlationId?: string }).correlationId,
        service: opts.serviceName,
      }),
      redact: {
        paths: [
          'req.headers.authorization',
          'req.headers.cookie',
          'req.body.password',
          'req.body.cpf',
          'req.body.cnpj',
          '*.password',
          '*.cpf',
          '*.cnpj',
        ],
        censor: '[REDACTED]',
      },
      transport: isDev
        ? {
            target: 'pino-pretty',
            options: { singleLine: true, colorize: true },
          }
        : undefined,
    },
  };
}

export function platformLoggerModule(opts: PlatformLoggerOptions) {
  return LoggerModule.forRoot(buildLoggerParams(opts));
}

export { CORRELATION_HEADER };
