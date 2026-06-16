import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RABBITMQ_CLIENT } from '@platform/messaging';
import { OutboxService } from '@platform/outbox';
import { DataSource } from 'typeorm';
import { ContractStatusAuditEntity } from '../entities/contract-status-audit.entity';
import { ContractEntity } from '../entities/contract.entity';
import { ContractsService } from './contracts.service';

describe('ContractsService transitions', () => {
  let service: ContractsService;
  const contract: ContractEntity = {
    id: 'c1',
    proposalId: 'p1',
    simulationId: 's1',
    offerId: 'o1',
    bankerId: 'b1',
    customerId: 'cu1',
    institutionId: 'i1',
    productVertical: 'vehicle-financing',
    contractedAmount: '10000',
    termMonths: 48,
    status: 'DRAFT',
    tenant: 'default',
    partnerSignatureRef: null,
    auditTrail: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const manager = {
    getRepository: jest.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ContractsService,
        {
          provide: getRepositoryToken(ContractEntity),
          useValue: { findOne: jest.fn(), create: jest.fn(), save: jest.fn() },
        },
        {
          provide: getRepositoryToken(ContractStatusAuditEntity),
          useValue: { create: jest.fn(), save: jest.fn() },
        },
        { provide: OutboxService, useValue: { enqueue: jest.fn() } },
        {
          provide: DataSource,
          useValue: {
            transaction: (fn: (m: typeof manager) => Promise<unknown>) => fn(manager),
          },
        },
        {
          provide: RABBITMQ_CLIENT,
          useValue: { assertQueue: jest.fn(), publish: jest.fn() },
        },
      ],
    }).compile();
    service = module.get(ContractsService);
  });

  it('rejects invalid DRAFT -> ACTIVE transition', async () => {
    const repo = {
      findOne: jest.fn().mockResolvedValue({ ...contract }),
      save: jest.fn(),
    };
    manager.getRepository.mockReturnValue(repo);
    await expect(
      service['transition']('c1', 'ACTIVE', 'corr', 'test', 'invalid'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
