import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { KafkaTopics } from '@platform/event-schemas';
import { OutboxService } from '@platform/outbox';
import { maskDocument, maskEmail, maskPhone } from '@platform/pii';
import { DataSource, Repository } from 'typeorm';
import { CustomerEntity } from '../entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customers: Repository<CustomerEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCustomerDto, correlationId: string): Promise<CustomerEntity> {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(CustomerEntity);
      const existing = await repo.findOne({
        where: { bankerId: dto.bankerId, document: dto.document.replace(/\D/g, '') },
      });
      if (existing) {
        throw new ConflictException('Customer already registered for this banker');
      }
      const customer = repo.create({
        bankerId: dto.bankerId,
        type: dto.type,
        document: dto.document.replace(/\D/g, ''),
        name: dto.name,
        email: dto.email ?? null,
        phone: dto.phone ?? null,
        tenant: dto.tenant ?? 'default',
      });
      const saved = await repo.save(customer);
      await this.outbox.enqueue(
        {
          aggregateType: 'Customer',
          aggregateId: saved.id,
          eventName: 'CustomerCreated',
          topic: KafkaTopics.Customer,
          tenant: saved.tenant,
          correlationId,
          payload: {
            customerId: saved.id,
            bankerId: saved.bankerId,
            type: saved.type,
          },
        },
        manager,
      );
      return saved;
    });
  }

  async findForBanker(bankerId: string, id: string): Promise<CustomerEntity> {
    const customer = await this.customers.findOne({ where: { id, bankerId } });
    if (!customer) {
      throw new NotFoundException('Customer not found for this banker');
    }
    return customer;
  }

  async findByDocument(bankerId: string, document: string): Promise<CustomerEntity | null> {
    return this.customers.findOne({
      where: { bankerId, document: document.replace(/\D/g, '') },
    });
  }

  assertTenantAccess(requestingBankerId: string, customer: CustomerEntity): void {
    if (customer.bankerId !== requestingBankerId) {
      throw new ForbiddenException('Customer belongs to another banker tenant');
    }
  }

  toResponse(customer: CustomerEntity) {
    return {
      id: customer.id,
      bankerId: customer.bankerId,
      type: customer.type,
      documentMasked: maskDocument(customer.document, customer.type),
      name: customer.name,
      emailMasked: customer.email ? maskEmail(customer.email) : null,
      phoneMasked: customer.phone ? maskPhone(customer.phone) : null,
      tenant: customer.tenant,
      createdAt: customer.createdAt,
    };
  }
}
