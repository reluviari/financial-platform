import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OutboxService } from '@platform/outbox';
import { DataSource } from 'typeorm';
import { BankerEntity } from '../entities/banker.entity';
import { BankersService } from './bankers.service';

describe('BankersService', () => {
  let service: BankersService;

  const mockBanker: BankerEntity = {
    id: 'b-1',
    email: 'a@b.com',
    document: '12345678901',
    profile: 'admin',
    plan: 'premium',
    status: 'active',
    tenant: 'default',
    certifications: [
      {
        type: 'CPA-10',
        issuedAt: '2025-01-01T00:00:00.000Z',
        expiresAt: '2030-01-01T00:00:00.000Z',
      },
    ],
    commissionOverrides: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const bankersRepo = {
    findOne: jest.fn().mockResolvedValue(mockBanker),
    create: jest.fn(),
    save: jest.fn(),
  };

  const outbox = { enqueue: jest.fn().mockResolvedValue({}) };

  const dataSource = {
    transaction: jest.fn((fn: (m: unknown) => Promise<unknown>) =>
      fn({
        getRepository: () => ({
          findOne: bankersRepo.findOne,
          create: (x: unknown) => x,
          save: async (x: BankerEntity) => x,
        }),
      }),
    ),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        BankersService,
        { provide: getRepositoryToken(BankerEntity), useValue: bankersRepo },
        { provide: OutboxService, useValue: outbox },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();
    service = module.get(BankersService);
  });

  it('marks banker eligible for vehicle financing with premium plan and CPA-10', async () => {
    const result = await service.checkEligibility('b-1', 'vehicle-financing');
    expect(result.eligible).toBe(true);
    expect(result.reasons).toHaveLength(0);
  });

  it('rejects banker on free plan for real-estate vertical', async () => {
    bankersRepo.findOne.mockResolvedValueOnce({ ...mockBanker, plan: 'free' });
    const result = await service.checkEligibility('b-1', 'real-estate-credit');
    expect(result.eligible).toBe(false);
    expect(result.reasons.some((r) => r.includes('Plan free'))).toBe(true);
  });
});
