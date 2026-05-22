import { NestFactory } from '@nestjs/core';
import { Logger as PinoLogger } from 'nestjs-pino';
import { correlationMiddleware } from '@platform/correlation';
import { AppModule } from './app/app.module';

async function bootstrap(): Promise<void> {
  process.env.SERVICE_NAME = process.env.SERVICE_NAME ?? 'credit-simulation-service';
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(PinoLogger));
  app.use(correlationMiddleware);
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 3005);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`[credit-simulation-service] listening on http://0.0.0.0:${port}`);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('bootstrap failed', err);
  process.exit(1);
});
