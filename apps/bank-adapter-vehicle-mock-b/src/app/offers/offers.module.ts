import { Module } from '@nestjs/common';
import { MessagingModule } from '@platform/messaging';
import { OffersController } from './offers.controller';
import { OffersQueueConsumer } from './offers-queue.consumer';
import { OffersService } from './offers.service';

@Module({
  imports: [MessagingModule],
  controllers: [OffersController],
  providers: [OffersService, OffersQueueConsumer],
})
export class OffersModule {}
