import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { ContractStatusAuditEntity } from './entities/contract-status-audit.entity';
import { ContractEntity } from './entities/contract.entity';
import { ContractsModule } from './contracts/contracts.module';
import { HealthModule } from './health/health.module';
import { InitContract1730000000013 } from '../migrations/1730000000013-InitContract';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'contract-service' }),
    platformDatabaseModule({
      serviceName: 'contract-service',
      entities: [ContractEntity, ContractStatusAuditEntity, OutboxEventEntity],
      migrations: [InitContract1730000000013],
      migrationsRun: true,
    }),
    ContractsModule,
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
