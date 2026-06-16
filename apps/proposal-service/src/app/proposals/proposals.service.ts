import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SubmitProposalV1, submitProposalQueueByVaultRef } from '@platform/command-schemas';
import {
  KafkaTopics,
  ProposalApprovedV1,
  ProposalSubmittedV1,
} from '@platform/event-schemas';
import { RABBITMQ_CLIENT, type RabbitMqClient } from '@platform/messaging';
import { OutboxService } from '@platform/outbox';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { ProposalDocumentEntity } from '../entities/proposal-document.entity';
import { ProposalEntity, type ProposalStatus } from '../entities/proposal.entity';
import { ObjectStorageService } from '../storage/object-storage.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';

const VEHICLE_REQUIRED_DOCS = ['RG', 'CNH'] as const;

const ALLOWED_TRANSITIONS: Record<ProposalStatus, ProposalStatus[]> = {
  DRAFT: ['READY_FOR_SUBMISSION', 'CANCELLED'],
  READY_FOR_SUBMISSION: ['SUBMITTED', 'CANCELLED'],
  SUBMITTED: ['IN_ANALYSIS', 'CANCELLED'],
  IN_ANALYSIS: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: [],
  REJECTED: [],
  CANCELLED: [],
};

@Injectable()
export class ProposalsService {
  constructor(
    @InjectRepository(ProposalEntity)
    private readonly proposals: Repository<ProposalEntity>,
    @InjectRepository(ProposalDocumentEntity)
    private readonly documents: Repository<ProposalDocumentEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
    private readonly storage: ObjectStorageService,
    @Inject(RABBITMQ_CLIENT) private readonly rabbit: RabbitMqClient,
  ) {}

  async create(dto: CreateProposalDto, correlationId: string): Promise<ProposalEntity> {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ProposalEntity);
      const proposal = repo.create({
        simulationId: dto.simulationId,
        offerId: dto.offerId,
        bankerId: dto.bankerId,
        customerId: dto.customerId,
        institutionId: dto.institutionId,
        institutionVaultRef: dto.institutionVaultRef,
        productVertical: 'vehicle-financing',
        status: 'DRAFT',
        tenant: 'default',
        offerSnapshot: dto.offerSnapshot,
      });
      const saved = await repo.save(proposal);
      await this.outbox.enqueue(
        {
          aggregateType: 'Proposal',
          aggregateId: saved.id,
          eventName: 'ProposalCreated',
          topic: KafkaTopics.Proposals,
          tenant: saved.tenant,
          correlationId,
          payload: {
            proposalId: saved.id,
            simulationId: saved.simulationId,
            offerId: saved.offerId,
            bankerId: saved.bankerId,
            customerId: saved.customerId,
            institutionId: saved.institutionId,
            productVertical: 'vehicle-financing',
          },
        },
        manager,
      );
      return saved;
    });
  }

  async findById(id: string, bankerId?: string): Promise<ProposalEntity> {
    const proposal = await this.proposals.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!proposal) throw new NotFoundException('Proposal not found');
    if (bankerId && proposal.bankerId !== bankerId) {
      throw new ForbiddenException('Tenant isolation violation');
    }
    return proposal;
  }

  async uploadDocument(
    proposalId: string,
    bankerId: string,
    dto: UploadDocumentDto,
  ): Promise<ProposalDocumentEntity> {
    const proposal = await this.findById(proposalId, bankerId);
    if (!['DRAFT', 'READY_FOR_SUBMISSION'].includes(proposal.status)) {
      throw new BadRequestException('Cannot upload documents in current status');
    }
    const body = Buffer.from(dto.contentBase64, 'base64');
    const key = `${proposal.id}/${dto.documentType}-${dto.fileName}`;
    const stored = await this.storage.putObject(key, body, dto.mimeType);
    const doc = this.documents.create({
      proposalId: proposal.id,
      documentType: dto.documentType,
      storageKey: stored.storageKey,
      fileName: dto.fileName,
      mimeType: dto.mimeType,
      sizeBytes: dto.sizeBytes,
      contentHash: stored.contentHash,
    });
    const saved = await this.documents.save(doc);
    const types = new Set(
      (await this.documents.find({ where: { proposalId: proposal.id } })).map(
        (d) => d.documentType,
      ),
    );
    if (VEHICLE_REQUIRED_DOCS.every((t) => types.has(t)) && proposal.status === 'DRAFT') {
      await this.transition(proposal.id, bankerId, 'READY_FOR_SUBMISSION', randomUUID());
    }
    return saved;
  }

  async submit(
    proposalId: string,
    bankerId: string,
    correlationId: string,
  ): Promise<ProposalEntity> {
    const proposal = await this.findById(proposalId, bankerId);
    if (proposal.status !== 'READY_FOR_SUBMISSION') {
      throw new BadRequestException('Proposal must be READY_FOR_SUBMISSION');
    }
    const vaultRef = proposal.institutionVaultRef ?? '';
    const queue = submitProposalQueueByVaultRef[vaultRef];
    if (!queue) {
      throw new BadRequestException('No adapter queue for institution');
    }

    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ProposalEntity);
      const current = await repo.findOne({ where: { id: proposalId } });
      if (!current) throw new NotFoundException('Proposal not found');
      current.status = 'SUBMITTED';
      const saved = await repo.save(current);

      const submittedPayload = ProposalSubmittedV1.parse({
        eventId: randomUUID(),
        eventName: 'ProposalSubmitted',
        eventVersion: 'v1',
        occurredAt: new Date().toISOString(),
        tenant: saved.tenant,
        correlationId,
        payload: {
          proposalId: saved.id,
          simulationId: saved.simulationId,
          institutionId: saved.institutionId,
        },
      });

      await this.outbox.enqueue(
        {
          aggregateType: 'Proposal',
          aggregateId: saved.id,
          eventName: 'ProposalSubmitted',
          topic: KafkaTopics.Proposals,
          tenant: saved.tenant,
          correlationId,
          payload: submittedPayload.payload,
        },
        manager,
      );

      const command = SubmitProposalV1.parse({
        commandId: randomUUID(),
        commandName: 'SubmitProposal',
        commandVersion: 'v1',
        issuedAt: new Date().toISOString(),
        tenant: saved.tenant,
        correlationId,
        payload: {
          proposalId: saved.id,
          simulationId: saved.simulationId,
          offerId: saved.offerId,
          institutionId: saved.institutionId,
          bankerId: saved.bankerId,
          customerId: saved.customerId,
          productVertical: 'vehicle-financing',
          idempotencyKey: randomUUID(),
        },
      });
      await this.rabbit.assertQueue(queue);
      await this.rabbit.publish({
        queue,
        message: command,
        correlationId,
        messageId: command.commandId,
      });

      void this.simulatePartnerApproval(saved.id, correlationId).catch(() => undefined);
      return saved;
    });
  }

  private async simulatePartnerApproval(
    proposalId: string,
    correlationId: string,
  ): Promise<void> {
    await new Promise((r) => setTimeout(r, 1500));
    await this.transition(proposalId, undefined, 'IN_ANALYSIS', correlationId);
    await new Promise((r) => setTimeout(r, 500));
    await this.transition(proposalId, undefined, 'APPROVED', correlationId);
  }

  private async transition(
    id: string,
    bankerId: string | undefined,
    next: ProposalStatus,
    correlationId: string,
  ): Promise<ProposalEntity> {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ProposalEntity);
      const proposal = await repo.findOne({ where: { id } });
      if (!proposal) throw new NotFoundException('Proposal not found');
      if (bankerId && proposal.bankerId !== bankerId) {
        throw new ForbiddenException('Tenant isolation violation');
      }
      const allowed = ALLOWED_TRANSITIONS[proposal.status] ?? [];
      if (!allowed.includes(next)) {
        throw new BadRequestException(
          `Invalid transition ${proposal.status} -> ${next}`,
        );
      }
      const previous = proposal.status;
      proposal.status = next;
      const saved = await repo.save(proposal);
      await this.outbox.enqueue(
        {
          aggregateType: 'Proposal',
          aggregateId: saved.id,
          eventName: 'ProposalStatusChanged',
          topic: KafkaTopics.Proposals,
          tenant: saved.tenant,
          correlationId,
          payload: {
            proposalId: saved.id,
            previousStatus: previous,
            newStatus: next,
          },
        },
        manager,
      );
      if (next === 'APPROVED') {
        const snapshot = saved.offerSnapshot as Record<string, unknown>;
        const monthly = Number(snapshot['monthlyPaymentAmount'] ?? 0);
        const term = Number(snapshot['termMonths'] ?? 48);
        const contractedAmount =
          monthly > 0 && term > 0 ? monthly * term : Number(snapshot['requestedAmount'] ?? 1);
        const approvedPayload = ProposalApprovedV1.parse({
          eventId: randomUUID(),
          eventName: 'ProposalApproved',
          eventVersion: 'v1',
          occurredAt: new Date().toISOString(),
          tenant: saved.tenant,
          correlationId,
          payload: {
            proposalId: saved.id,
            simulationId: saved.simulationId,
            offerId: saved.offerId,
            bankerId: saved.bankerId,
            customerId: saved.customerId,
            institutionId: saved.institutionId,
            productVertical: 'vehicle-financing',
            contractedAmount: contractedAmount > 0 ? contractedAmount : 1,
            termMonths: term > 0 ? term : 48,
          },
        });
        await this.outbox.enqueue(
          {
            aggregateType: 'Proposal',
            aggregateId: saved.id,
            eventName: 'ProposalApproved',
            topic: KafkaTopics.Proposals,
            tenant: saved.tenant,
            correlationId,
            payload: approvedPayload.payload,
          },
          manager,
        );
      }
      return saved;
    });
  }

  toResponse(proposal: ProposalEntity) {
    return {
      id: proposal.id,
      simulationId: proposal.simulationId,
      offerId: proposal.offerId,
      bankerId: proposal.bankerId,
      customerId: proposal.customerId,
      institutionId: proposal.institutionId,
      status: proposal.status,
      productVertical: proposal.productVertical,
      offerSnapshot: proposal.offerSnapshot,
      documents: (proposal.documents ?? []).map((d) => ({
        id: d.id,
        documentType: d.documentType,
        fileName: d.fileName,
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
      })),
      createdAt: proposal.createdAt,
      updatedAt: proposal.updatedAt,
    };
  }
}
