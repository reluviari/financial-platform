import { NestFactory } from '@nestjs/core';
import { Logger as PinoLogger } from 'nestjs-pino';
import { correlationMiddleware } from '@platform/correlation';
import { AppModule } from './app/app.module';

async function bootstrap(): Promise<void> {
  process.env.SERVICE_NAME = process.env.SERVICE_NAME ?? 'bank-adapter-vehicle-mock-a';
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(PinoLogger));
  app.use(correlationMiddleware);
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 3010);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`[bank-adapter-vehicle-mock-a] listening on http://0.0.0.0:${port}`);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('bootstrap failed', err);
  process.exit(1);
});
