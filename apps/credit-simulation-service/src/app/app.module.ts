import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { SimulationEntity } from './entities/simulation.entity';
import { SimulationsModule } from './simulations/simulations.module';
import { HealthModule } from './health/health.module';
import { InitSimulation1730000000010 } from '../migrations/1730000000010-InitSimulation';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'credit-simulation-service' }),
    platformDatabaseModule({
      serviceName: 'credit-simulation-service',
      entities: [SimulationEntity, OutboxEventEntity],
      migrations: [InitSimulation1730000000010],
      migrationsRun: true,
    }),
    SimulationsModule,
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
