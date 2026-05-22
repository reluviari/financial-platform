import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { ProductEntity } from './entities/product.entity';
import { ProductsModule } from './products/products.module';
import { HealthModule } from './health/health.module';
import { InitCatalog1730000000003 } from '../migrations/1730000000003-InitCatalog';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'product-catalog-service' }),
    platformDatabaseModule({
      serviceName: 'product-catalog-service',
      entities: [ProductEntity, OutboxEventEntity],
      migrations: [InitCatalog1730000000003],
      migrationsRun: true,
    }),
    ProductsModule,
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
