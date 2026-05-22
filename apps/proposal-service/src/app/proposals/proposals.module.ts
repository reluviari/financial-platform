import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagingModule } from '@platform/messaging';
import { OutboxModule } from '@platform/outbox';
import { ProposalDocumentEntity } from '../entities/proposal-document.entity';
import { ProposalEntity } from '../entities/proposal.entity';
import { ObjectStorageService } from '../storage/object-storage.service';
import { ProposalsController } from './proposals.controller';
import { ProposalsService } from './proposals.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProposalEntity, ProposalDocumentEntity]),
    OutboxModule.register(),
    MessagingModule,
  ],
  controllers: [ProposalsController],
  providers: [ProposalsService, ObjectStorageService],
})
export class ProposalsModule {}
