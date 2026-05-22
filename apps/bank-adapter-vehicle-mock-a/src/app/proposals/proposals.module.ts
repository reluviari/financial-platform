import { Module } from '@nestjs/common';
import { MessagingModule } from '@platform/messaging';
import { ProposalsQueueConsumer } from './proposals-queue.consumer';
import { ProposalsService } from './proposals.service';

@Module({
  imports: [MessagingModule],
  providers: [ProposalsService, ProposalsQueueConsumer],
})
export class ProposalsModule {}
