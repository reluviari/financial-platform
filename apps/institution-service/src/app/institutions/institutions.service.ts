import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { KafkaTopics } from '@platform/event-schemas';
import { OutboxService } from '@platform/outbox';
import { DataSource, Repository } from 'typeorm';
import { InstitutionEntity } from '../entities/institution.entity';
import { CreateInstitutionDto } from './dto/create-institution.dto';

@Injectable()
export class InstitutionsService {
  constructor(
    @InjectRepository(InstitutionEntity)
    private readonly institutions: Repository<InstitutionEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
  ) {}

  private assertNoRawCredentials(dto: CreateInstitutionDto): void {
    const agreement = JSON.stringify(dto.commercialAgreement ?? {});
    if (/"(apiKey|clientSecret|password|rawCredential)":/i.test(agreement)) {
      throw new BadRequestException('Raw credentials must not be stored; use credentialVaultRef only');
    }
    const dtoRecord = dto as unknown as Record<string, unknown>;
    for (const key of ['apiKey', 'clientSecret', 'password', 'rawCredential']) {
      if (key in dtoRecord && typeof dtoRecord[key] === 'string') {
        throw new BadRequestException('Raw credentials must not be stored; use credentialVaultRef only');
      }
    }
  }

  async findByDocument(document: string): Promise<InstitutionEntity> {
    const inst = await this.institutions.findOne({ where: { document } });
    if (!inst) {
      throw new NotFoundException('Institution not found');
    }
    return inst;
  }

  async register(dto: CreateInstitutionDto, correlationId: string): Promise<InstitutionEntity> {
    this.assertNoRawCredentials(dto);
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(InstitutionEntity);
      const entity = repo.create({
        name: dto.name,
        document: dto.document,
        status: 'active',
        supportedProducts: dto.supportedProducts,
        commercialAgreement: dto.commercialAgreement ?? {},
        credentialVaultRef: dto.credentialVaultRef,
        slaTargetMs: dto.slaTargetMs ?? 1500,
      });
      const saved = await repo.save(entity);
      await this.outbox.enqueue(
        {
          aggregateType: 'Institution',
          aggregateId: saved.id,
          eventName: 'InstitutionRegistered',
          topic: KafkaTopics.Institution,
          tenant: 'default',
          correlationId,
          payload: {
            institutionId: saved.id,
            name: saved.name,
            status: saved.status,
            supportedProducts: saved.supportedProducts,
          },
        },
        manager,
      );
      return saved;
    });
  }

  async findActive(): Promise<InstitutionEntity[]> {
    return this.institutions.find({ where: { status: 'active' } });
  }

  async findById(id: string): Promise<InstitutionEntity> {
    const inst = await this.institutions.findOne({ where: { id } });
    if (!inst) throw new NotFoundException('Institution not found');
    return inst;
  }

  toResponse(inst: InstitutionEntity) {
    return {
      id: inst.id,
      name: inst.name,
      document: inst.document,
      status: inst.status,
      supportedProducts: inst.supportedProducts,
      commercialAgreement: inst.commercialAgreement,
      credentialVaultRef: inst.credentialVaultRef,
      slaTargetMs: inst.slaTargetMs,
      createdAt: inst.createdAt,
    };
  }
}
