import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { OffersModule } from './offers/offers.module';
import { ProposalsModule } from './proposals/proposals.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'bank-adapter-vehicle-mock-a' }),
    OffersModule,
    ProposalsModule,
    HealthModule,
  ],
})
export class AppModule {}
