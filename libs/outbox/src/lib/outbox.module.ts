import { DynamicModule, Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaOutboxRelay } from './kafka-outbox.relay';
import { OutboxCleanupService } from './outbox-cleanup.service';
import { OutboxEventEntity } from './outbox.entity';
import { OutboxService } from './outbox.service';

@Module({})
export class OutboxModule {
  static register(): DynamicModule {
    return {
      module: OutboxModule,
      imports: [
        TypeOrmModule.forFeature([OutboxEventEntity]),
        ScheduleModule.forRoot(),
      ],
      providers: [OutboxService, KafkaOutboxRelay, OutboxCleanupService],
      exports: [OutboxService, TypeOrmModule],
    };
  }
}
