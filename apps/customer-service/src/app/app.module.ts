import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { CustomerEntity } from './entities/customer.entity';
import { CustomersModule } from './customers/customers.module';
import { HealthModule } from './health/health.module';
import { InitCustomer1730000000004 } from '../migrations/1730000000004-InitCustomer';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'customer-service' }),
    platformDatabaseModule({
      serviceName: 'customer-service',
      entities: [CustomerEntity, OutboxEventEntity],
      migrations: [InitCustomer1730000000004],
      migrationsRun: true,
    }),
    CustomersModule,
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
