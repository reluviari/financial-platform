import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OutboxService } from '@platform/outbox';
import axios from 'axios';
import { DataSource } from 'typeorm';
import { ProductEntity } from '../entities/product.entity';
import { ProductsService } from './products.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ProductsService', () => {
  let service: ProductsService;

  const product: ProductEntity = {
    id: 'p-1',
    name: 'Veículos',
    vertical: 'vehicle-financing',
    status: 'active',
    rateMin: 1,
    rateMax: 2,
    termMinMonths: 12,
    termMaxMonths: 60,
    valueMin: 10000,
    valueMax: 500000,
    feeStructure: {},
    eligibilityRules: {
      requiredCertifications: ['CPA-10'],
      allowedPlans: ['free', 'basic', 'premium'],
    },
    institutionIds: ['i-1'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const productsRepo = {
    find: jest.fn().mockResolvedValue([product]),
    findOne: jest.fn().mockResolvedValue(product),
    create: jest.fn((x) => x),
    save: jest.fn(async (x) => ({ ...x, id: 'p-1' })),
  };

  const outbox = { enqueue: jest.fn().mockResolvedValue({}) };
  const dataSource = {
    transaction: jest.fn((fn: (m: unknown) => Promise<unknown>) =>
      fn({ getRepository: () => productsRepo }),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockedAxios.get.mockResolvedValue({ data: { eligible: true, reasons: [] } });
    const module = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(ProductEntity), useValue: productsRepo },
        { provide: OutboxService, useValue: outbox },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();
    service = module.get(ProductsService);
  });

  it('returns only eligible products for banker', async () => {
    const available = await service.availableForBanker('b-1');
    expect(available).toHaveLength(1);
    expect(available[0].eligible).toBe(true);
    expect(mockedAxios.get).toHaveBeenCalled();
  });

  it('excludes products when banker eligibility fails', async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { eligible: false, reasons: ['Plan free does not include'] },
    });
    const available = await service.availableForBanker('b-1');
    expect(available).toHaveLength(0);
  });
});
