import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OutboxService } from '@platform/outbox';
import { DataSource } from 'typeorm';
import { InstitutionEntity } from '../entities/institution.entity';
import { InstitutionsService } from './institutions.service';

describe('InstitutionsService', () => {
  let service: InstitutionsService;

  const institutionsRepo = {
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    create: jest.fn((x) => x),
    save: jest.fn(async (x) => ({ ...x, id: 'inst-1', status: 'active' })),
  };

  const outbox = { enqueue: jest.fn().mockResolvedValue({}) };
  const dataSource = {
    transaction: jest.fn((fn: (m: unknown) => Promise<unknown>) =>
      fn({
        getRepository: () => institutionsRepo,
      }),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        InstitutionsService,
        { provide: getRepositoryToken(InstitutionEntity), useValue: institutionsRepo },
        { provide: OutboxService, useValue: outbox },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();
    service = module.get(InstitutionsService);
  });

  it('rejects payloads that look like raw credentials', async () => {
    await expect(
      service.register(
        {
          name: 'X',
          document: '12345678000199',
          supportedProducts: [],
          credentialVaultRef: 'secret',
          commercialAgreement: { apiKey: 'leaked-key' },
        },
        'corr',
      ),
    ).rejects.toThrow(/Raw credentials/);
  });

  it('registers institution with vault ref only', async () => {
    const inst = await service.register(
      {
        name: 'BancoVeicA',
        document: '12345678000101',
        supportedProducts: ['vehicle-financing'],
        credentialVaultRef: 'INSTITUTION_VEHICLE_MOCK_A_API_KEY',
      },
      'corr',
    );
    expect(inst.id).toBe('inst-1');
    expect(outbox.enqueue).toHaveBeenCalled();
  });
});
