import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { HealthModule } from './health/health.module';
import { ProxyModule } from './proxy/proxy.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'api-gateway' }),
    HealthModule,
    ProxyModule,
  ],
})
export class AppModule {}
