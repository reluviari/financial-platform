import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { InstitutionEntity } from './entities/institution.entity';
import { InstitutionsModule } from './institutions/institutions.module';
import { HealthModule } from './health/health.module';
import { InitInstitution1730000000002 } from '../migrations/1730000000002-InitInstitution';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'institution-service' }),
    platformDatabaseModule({
      serviceName: 'institution-service',
      entities: [InstitutionEntity, OutboxEventEntity],
      migrations: [InitInstitution1730000000002],
      migrationsRun: true,
    }),
    InstitutionsModule,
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
