import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { BankerEntity } from './entities/banker.entity';
import { BankersModule } from './bankers/bankers.module';
import { HealthModule } from './health/health.module';
import { InitBanker1730000000001 } from '../migrations/1730000000001-InitBanker';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'banker-service' }),
    platformDatabaseModule({
      serviceName: 'banker-service',
      entities: [BankerEntity, OutboxEventEntity],
      migrations: [InitBanker1730000000001],
      migrationsRun: true,
    }),
    BankersModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, transform: true }),
    },
  ],
})
export class AppModule {}
