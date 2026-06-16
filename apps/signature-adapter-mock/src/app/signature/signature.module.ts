import { Module } from '@nestjs/common';
import { MessagingModule } from '@platform/messaging';
import { SignatureQueueConsumer } from './signature-queue.consumer';
import { SignatureService } from './signature.service';

@Module({
  imports: [MessagingModule],
  providers: [SignatureService, SignatureQueueConsumer],
})
export class SignatureModule {}
