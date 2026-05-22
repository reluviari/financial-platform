import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  CertificationType,
  PLAN_VERTICALS,
  ProductVertical,
  VERTICAL_DEFAULT_CERTS,
} from '@platform/domain-types';
import { KafkaTopics } from '@platform/event-schemas';
import { OutboxService } from '@platform/outbox';
import { maskCpf, maskEmail } from '@platform/pii';
import { DataSource, Repository } from 'typeorm';
import { BankerEntity } from '../entities/banker.entity';
import { CreateBankerDto } from './dto/create-banker.dto';
import { UpdateBankerStatusDto } from './dto/update-banker-status.dto';

@Injectable()
export class BankersService {
  constructor(
    @InjectRepository(BankerEntity)
    private readonly bankers: Repository<BankerEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateBankerDto, correlationId: string): Promise<BankerEntity> {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(BankerEntity);
      const existing = await repo.findOne({ where: { email: dto.email } });
      if (existing) {
        throw new BadRequestException('Banker email already registered');
      }
      const banker = repo.create({
        email: dto.email,
        document: dto.document.replace(/\D/g, ''),
        profile: dto.profile ?? 'operational',
        plan: dto.plan ?? 'free',
        status: 'active',
        tenant: dto.tenant ?? 'default',
        certifications: dto.certifications ?? [],
        commissionOverrides: [],
      });
      const saved = await repo.save(banker);
      await this.outbox.enqueue(
        {
          aggregateType: 'Banker',
          aggregateId: saved.id,
          eventName: 'BankerCreated',
          topic: KafkaTopics.Banker,
          tenant: saved.tenant,
          correlationId,
          payload: {
            bankerId: saved.id,
            email: maskEmail(saved.email),
            plan: saved.plan,
            status: saved.status,
          },
        },
        manager,
      );
      return saved;
    });
  }

  async findByEmail(email: string): Promise<BankerEntity> {
    const banker = await this.bankers.findOne({ where: { email } });
    if (!banker) {
      throw new NotFoundException('Banker not found');
    }
    return banker;
  }

  async findById(id: string): Promise<BankerEntity> {
    const banker = await this.bankers.findOne({ where: { id } });
    if (!banker) throw new NotFoundException('Banker not found');
    return banker;
  }

  async updateStatus(
    id: string,
    dto: UpdateBankerStatusDto,
    correlationId: string,
  ): Promise<BankerEntity> {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(BankerEntity);
      const banker = await repo.findOne({ where: { id } });
      if (!banker) throw new NotFoundException('Banker not found');
      const previous = banker.status;
      banker.status = dto.status;
      const saved = await repo.save(banker);
      if (previous !== dto.status) {
        await this.outbox.enqueue(
          {
            aggregateType: 'Banker',
            aggregateId: saved.id,
            eventName: 'BankerStatusChanged',
            topic: KafkaTopics.Banker,
            tenant: saved.tenant,
            correlationId,
            payload: {
              bankerId: saved.id,
              previousStatus: previous,
              newStatus: saved.status,
            },
          },
          manager,
        );
      }
      return saved;
    });
  }

  /** TD-0004-REQ-03: eligibility for product vertical */
  async checkEligibility(
    bankerId: string,
    vertical: ProductVertical,
    requiredCerts: CertificationType[] = VERTICAL_DEFAULT_CERTS[vertical] ?? ['CPA-10'],
  ): Promise<{ eligible: boolean; reasons: string[] }> {
    const banker = await this.findById(bankerId);
    const reasons: string[] = [];
    if (banker.status !== 'active') {
      reasons.push(`Banker status is ${banker.status}`);
    }
    const allowedVerticals = PLAN_VERTICALS[banker.plan];
    if (!allowedVerticals.includes(vertical)) {
      reasons.push(`Plan ${banker.plan} does not include vertical ${vertical}`);
    }
    const now = new Date();
    const validCerts = banker.certifications.filter(
      (c) => new Date(c.expiresAt) > now && requiredCerts.includes(c.type),
    );
    if (validCerts.length === 0) {
      reasons.push(
        `Missing valid certification among: ${requiredCerts.join(', ')}`,
      );
    }
    return { eligible: reasons.length === 0, reasons };
  }

  toResponse(banker: BankerEntity) {
    return {
      id: banker.id,
      email: banker.email,
      documentMasked: maskCpf(banker.document),
      profile: banker.profile,
      plan: banker.plan,
      status: banker.status,
      tenant: banker.tenant,
      certifications: banker.certifications,
      createdAt: banker.createdAt,
      updatedAt: banker.updatedAt,
    };
  }
}
