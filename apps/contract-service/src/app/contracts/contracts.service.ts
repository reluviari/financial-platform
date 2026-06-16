import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RequestSignatureV1, RabbitQueues } from '@platform/command-schemas';
import { KafkaTopics, type ProposalApproved } from '@platform/event-schemas';
import { RABBITMQ_CLIENT, type RabbitMqClient } from '@platform/messaging';
import { OutboxService } from '@platform/outbox';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { ContractStatusAuditEntity } from '../entities/contract-status-audit.entity';
import {
  ContractEntity,
  type ContractStatus,
} from '../entities/contract.entity';
import { SignatureCompletedDto } from './dto/signature-completed.dto';

const ALLOWED_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
  DRAFT: ['SIGNATURE_PENDING', 'CANCELLED'],
  SIGNATURE_PENDING: ['SIGNED', 'CANCELLED'],
  SIGNED: ['ACTIVE', 'CANCELLED'],
  ACTIVE: [],
  CANCELLED: [],
};

@Injectable()
export class ContractsService {
  private readonly callbackBase =
    process.env['CONTRACT_SERVICE_PUBLIC_URL'] ??
    `http://localhost:${process.env['PORT'] ?? 3013}`;

  constructor(
    @InjectRepository(ContractEntity)
    private readonly contracts: Repository<ContractEntity>,
    @InjectRepository(ContractStatusAuditEntity)
    private readonly audit: Repository<ContractStatusAuditEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
    @Inject(RABBITMQ_CLIENT) private readonly rabbit: RabbitMqClient,
  ) {}

  async handleProposalApproved(
    envelope: ProposalApproved,
    correlationId: string,
  ): Promise<ContractEntity | null> {
    const p = envelope.payload;
    const existing = await this.contracts.findOne({ where: { proposalId: p.proposalId } });
    if (existing) return existing;

    const contract = await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ContractEntity);
      const created = repo.create({
        proposalId: p.proposalId,
        simulationId: p.simulationId,
        offerId: p.offerId,
        bankerId: p.bankerId,
        customerId: p.customerId,
        institutionId: p.institutionId,
        productVertical: p.productVertical,
        contractedAmount: String(p.contractedAmount),
        termMonths: p.termMonths,
        status: 'DRAFT',
        tenant: envelope.tenant,
      });
      const saved = await repo.save(created);
      await this.recordAudit(manager, saved.id, 'DRAFT', 'DRAFT', 'system', 'created');
      await this.outbox.enqueue(
        {
          aggregateType: 'Contract',
          aggregateId: saved.id,
          eventName: 'ContractCreated',
          topic: KafkaTopics.Contracts,
          tenant: saved.tenant,
          correlationId,
          payload: {
            contractId: saved.id,
            proposalId: saved.proposalId,
            bankerId: saved.bankerId,
            institutionId: saved.institutionId,
            contractedAmount: p.contractedAmount,
          },
        },
        manager,
      );
      return saved;
    });

    await this.requestSignature(contract.id, correlationId);
    return contract;
  }

  async findByProposalId(proposalId: string, bankerId?: string): Promise<ContractEntity> {
    const contract = await this.contracts.findOne({
      where: { proposalId },
      relations: ['auditTrail'],
    });
    if (!contract) throw new NotFoundException('Contract not found');
    if (bankerId && contract.bankerId !== bankerId) {
      throw new ForbiddenException('Tenant isolation violation');
    }
    return contract;
  }

  async findById(id: string, bankerId?: string): Promise<ContractEntity> {
    const contract = await this.contracts.findOne({
      where: { id },
      relations: ['auditTrail'],
    });
    if (!contract) throw new NotFoundException('Contract not found');
    if (bankerId && contract.bankerId !== bankerId) {
      throw new ForbiddenException('Tenant isolation violation');
    }
    return contract;
  }

  async requestSignature(contractId: string, correlationId: string): Promise<ContractEntity> {
    const contract = await this.findById(contractId);
    if (contract.status !== 'DRAFT') {
      throw new BadRequestException('Contract must be in DRAFT to request signature');
    }
    const updated = await this.transition(
      contract.id,
      'SIGNATURE_PENDING',
      correlationId,
      'signature-adapter',
      'RequestSignature dispatched',
    );

    const command = RequestSignatureV1.parse({
      commandId: randomUUID(),
      commandName: 'RequestSignature',
      commandVersion: 'v1',
      issuedAt: new Date().toISOString(),
      tenant: updated.tenant,
      correlationId,
      payload: {
        contractId: updated.id,
        proposalId: updated.proposalId,
        bankerId: updated.bankerId,
        customerId: updated.customerId,
        callbackUrl: `${this.callbackBase}/api/v1/internal/contracts/${updated.id}/signature-completed`,
        idempotencyKey: randomUUID(),
      },
    });
    await this.rabbit.assertQueue(RabbitQueues.RequestSignature);
    await this.rabbit.publish({
      queue: RabbitQueues.RequestSignature,
      message: command,
      correlationId,
      messageId: command.commandId,
    });
    return updated;
  }

  async completeSignature(
    contractId: string,
    dto: SignatureCompletedDto,
    correlationId: string,
  ): Promise<ContractEntity> {
    const contract = await this.findById(contractId);
    if (contract.status === 'ACTIVE' && contract.partnerSignatureRef === dto.partnerReference) {
      return contract;
    }
    if (contract.status !== 'SIGNATURE_PENDING' && contract.status !== 'SIGNED') {
      throw new BadRequestException(`Cannot complete signature from status ${contract.status}`);
    }

    let current = contract;
    if (current.status === 'SIGNATURE_PENDING') {
      current = await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(ContractEntity);
        const row = await repo.findOne({ where: { id: contractId } });
        if (!row) throw new NotFoundException('Contract not found');
        row.partnerSignatureRef = dto.partnerReference;
        const saved = await repo.save(row);
        const signed = await this.transitionInManager(
          manager,
          saved,
          'SIGNED',
          correlationId,
          'signature-adapter',
          'Partner signature completed',
        );
        await this.outbox.enqueue(
          {
            aggregateType: 'Contract',
            aggregateId: signed.id,
            eventName: 'ContractSigned',
            topic: KafkaTopics.Contracts,
            tenant: signed.tenant,
            correlationId,
            payload: {
              contractId: signed.id,
              proposalId: signed.proposalId,
              bankerId: signed.bankerId,
              partnerSignatureRef: dto.partnerReference,
              signedAt: new Date().toISOString(),
            },
          },
          manager,
        );
        return signed;
      });
    }

    if (current.status === 'SIGNED') {
      current = await this.transition(
        current.id,
        'ACTIVE',
        correlationId,
        'signature-adapter',
        'Contract activated',
      );
    }
    return current;
  }

  private async transition(
    id: string,
    next: ContractStatus,
    correlationId: string,
    actor: string,
    reason: string,
  ): Promise<ContractEntity> {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ContractEntity);
      const contract = await repo.findOne({ where: { id } });
      if (!contract) throw new NotFoundException('Contract not found');
      return this.transitionInManager(manager, contract, next, correlationId, actor, reason);
    });
  }

  private async transitionInManager(
    manager: DataSource['manager'],
    contractRef: Pick<ContractEntity, 'id'>,
    next: ContractStatus,
    correlationId: string,
    actor: string,
    reason: string,
  ): Promise<ContractEntity> {
    const repo = manager.getRepository(ContractEntity);
    const contract = await repo.findOne({ where: { id: contractRef.id } });
    if (!contract) throw new NotFoundException('Contract not found');
    const allowed = ALLOWED_TRANSITIONS[contract.status] ?? [];
    if (!allowed.includes(next)) {
      throw new BadRequestException(`Invalid transition ${contract.status} -> ${next}`);
    }
    const previous = contract.status;
    contract.status = next;
    const saved = await repo.save(contract);
    await this.recordAudit(manager, saved.id, previous, next, actor, reason);
    await this.outbox.enqueue(
      {
        aggregateType: 'Contract',
        aggregateId: saved.id,
        eventName: 'ContractStatusChanged',
        topic: KafkaTopics.Contracts,
        tenant: saved.tenant,
        correlationId,
        payload: {
          contractId: saved.id,
          previousStatus: previous,
          newStatus: next,
        },
      },
      manager,
    );
    return saved;
  }

  private async recordAudit(
    manager: DataSource['manager'],
    contractId: string,
    previous: ContractStatus,
    next: ContractStatus,
    actor: string,
    reason: string,
  ): Promise<void> {
    if (previous === next && reason !== 'created') return;
    const repo = manager.getRepository(ContractStatusAuditEntity);
    await repo.save(
      repo.create({
        contractId,
        previousStatus: previous,
        newStatus: next,
        actor,
        reason,
      }),
    );
  }

  toResponse(contract: ContractEntity) {
    return {
      id: contract.id,
      proposalId: contract.proposalId,
      simulationId: contract.simulationId,
      offerId: contract.offerId,
      bankerId: contract.bankerId,
      customerId: contract.customerId,
      institutionId: contract.institutionId,
      status: contract.status,
      contractedAmount: Number(contract.contractedAmount),
      termMonths: contract.termMonths,
      partnerSignatureRef: contract.partnerSignatureRef,
      auditTrail: (contract.auditTrail ?? []).map((a) => ({
        previousStatus: a.previousStatus,
        newStatus: a.newStatus,
        actor: a.actor,
        reason: a.reason,
        createdAt: a.createdAt,
      })),
      createdAt: contract.createdAt,
      updatedAt: contract.updatedAt,
    };
  }
}
