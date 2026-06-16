import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { SignatureModule } from './signature/signature.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'signature-adapter-mock' }),
    SignatureModule,
    HealthModule,
  ],
})
export class AppModule {}
