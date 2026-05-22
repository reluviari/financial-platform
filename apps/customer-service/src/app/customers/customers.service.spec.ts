import { ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OutboxService } from '@platform/outbox';
import { DataSource } from 'typeorm';
import { CustomerEntity } from '../entities/customer.entity';
import { CustomersService } from './customers.service';

describe('CustomersService', () => {
  let service: CustomersService;

  const customer: CustomerEntity = {
    id: 'c-1',
    bankerId: 'b-1',
    type: 'PF',
    document: '98765432100',
    name: 'Cliente',
    email: null,
    phone: null,
    tenant: 'default',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const customersRepo = {
    findOne: jest.fn().mockResolvedValue(customer),
    create: jest.fn((x) => x),
    save: jest.fn(async (x) => ({ ...x, id: 'c-new' })),
  };

  const outbox = { enqueue: jest.fn().mockResolvedValue({}) };
  const dataSource = {
    transaction: jest.fn((fn: (m: unknown) => Promise<unknown>) =>
      fn({ getRepository: () => customersRepo }),
    ),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: getRepositoryToken(CustomerEntity), useValue: customersRepo },
        { provide: OutboxService, useValue: outbox },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();
    service = module.get(CustomersService);
  });

  it('enforces tenant isolation between bankers', () => {
    expect(() => service.assertTenantAccess('b-2', customer)).toThrow(ForbiddenException);
    expect(() => service.assertTenantAccess('b-1', customer)).not.toThrow();
  });

  it('masks document in response', () => {
    const res = service.toResponse(customer);
    expect(res.documentMasked).toContain('***');
    expect(res.documentMasked).not.toContain('98765432100');
  });
});
