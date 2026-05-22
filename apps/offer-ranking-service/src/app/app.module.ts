import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { RankingsModule } from './rankings/rankings.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'offer-ranking-service' }),
    RankingsModule,
    HealthModule,
  ],
})
export class AppModule {}
