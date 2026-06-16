import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagingModule } from '@platform/messaging';
import { OutboxModule } from '@platform/outbox';
import { ContractStatusAuditEntity } from '../entities/contract-status-audit.entity';
import { ContractEntity } from '../entities/contract.entity';
import { ContractsController } from './contracts.controller';
import { ContractsInternalController } from './contracts-internal.controller';
import { ContractsService } from './contracts.service';
import { ProposalApprovedListener } from './proposal-approved.listener';

@Module({
  imports: [
    TypeOrmModule.forFeature([ContractEntity, ContractStatusAuditEntity]),
    OutboxModule.register(),
    MessagingModule,
  ],
  controllers: [ContractsController, ContractsInternalController],
  providers: [ContractsService, ProposalApprovedListener],
})
export class ContractsModule {}
