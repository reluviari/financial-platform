#!/usr/bin/env node
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const NEST_APPS = [
  { name: 'api-gateway', port: 3000 },
  { name: 'identity-service', port: 3001 },
  { name: 'banker-service', port: 3002 },
  { name: 'product-catalog-service', port: 3003 },
  { name: 'customer-service', port: 3004 },
  { name: 'credit-simulation-service', port: 3005 },
  { name: 'offer-orchestrator-service', port: 3006 },
  { name: 'bank-adapter-vehicle-mock-a', port: 3010 },
  { name: 'bank-adapter-vehicle-mock-b', port: 3011 },
  { name: 'offer-ranking-service', port: 3007 },
];

function writeIfMissing(path, contents) {
  if (!existsSync(path)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
    console.log('created', path);
  } else {
    console.log('exists ', path);
  }
}

function overwrite(path, contents) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
  console.log('wrote  ', path);
}

const healthControllerSrc = `import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('/healthz')
  healthz(): { status: 'ok'; service: string; uptimeSeconds: number } {
    return {
      status: 'ok',
      service: process.env.SERVICE_NAME ?? 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
    };
  }

  @Get('/readyz')
  readyz(): { status: 'ready' } {
    return { status: 'ready' };
  }
}
`;

const metricsControllerSrc = `import { Controller, Get, Header } from '@nestjs/common';
import { Registry, collectDefaultMetrics } from 'prom-client';

const registry = new Registry();
collectDefaultMetrics({ register: registry });

@Controller()
export class MetricsController {
  @Get('/metrics')
  @Header('Content-Type', registry.contentType)
  async metrics(): Promise<string> {
    return registry.metrics();
  }
}
`;

const healthModuleSrc = `import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MetricsController } from './metrics.controller';

@Module({
  controllers: [HealthController, MetricsController],
})
export class HealthModule {}
`;

function appModuleSrc(serviceName) {
  return `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: '${serviceName}' }),
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
`;
}

function mainSrc(serviceName, port) {
  return `import { NestFactory } from '@nestjs/core';
import { Logger as PinoLogger } from 'nestjs-pino';
import { correlationMiddleware } from '@platform/correlation';
import { AppModule } from './app/app.module';

async function bootstrap(): Promise<void> {
  process.env.SERVICE_NAME = process.env.SERVICE_NAME ?? '${serviceName}';
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(PinoLogger));
  app.use(correlationMiddleware);
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? ${port});
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(\`[${serviceName}] listening on http://0.0.0.0:\${port}\`);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('bootstrap failed', err);
  process.exit(1);
});
`;
}

for (const app of NEST_APPS) {
  const appDir = join(ROOT, 'apps', app.name, 'src');
  overwrite(join(appDir, 'app', 'health', 'health.controller.ts'), healthControllerSrc);
  overwrite(join(appDir, 'app', 'health', 'metrics.controller.ts'), metricsControllerSrc);
  overwrite(join(appDir, 'app', 'health', 'health.module.ts'), healthModuleSrc);
  overwrite(join(appDir, 'app', 'app.module.ts'), appModuleSrc(app.name));
  overwrite(join(appDir, 'main.ts'), mainSrc(app.name, app.port));
}

console.log('\\nPatched', NEST_APPS.length, 'NestJS apps with /healthz, /metrics, pino logger, and correlation middleware.');
