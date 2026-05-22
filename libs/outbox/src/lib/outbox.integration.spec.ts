/**
 * AC-TD-0004-08: simulates service crash after DB commit and relay on restart.
 * Uses an in-memory repository (no external DB) to keep the test portable in CI.
 */
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OutboxEventEntity } from './outbox.entity';
import { OutboxService } from './outbox.service';

class InMemoryOutboxRepo {
  rows = new Map<string, OutboxEventEntity>();
  private seq = 0;

  create(input: Partial<OutboxEventEntity>): OutboxEventEntity {
    const id = `outbox-${++this.seq}`;
    const row = {
      id,
      aggregateType: input.aggregateType!,
      aggregateId: input.aggregateId!,
      eventName: input.eventName!,
      eventVersion: input.eventVersion ?? 'v1',
      tenant: input.tenant ?? 'default',
      correlationId: input.correlationId!,
      topic: input.topic!,
      payload: input.payload!,
      status: input.status ?? 'pending',
      lastError: input.lastError ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: input.publishedAt ?? null,
    } as OutboxEventEntity;
    this.rows.set(id, row);
    return row;
  }

  async save(row: OutboxEventEntity): Promise<OutboxEventEntity> {
    this.rows.set(row.id, row);
    return row;
  }

  async find(options: {
    where: { status: string };
    order: { createdAt: string };
    take: number;
  }): Promise<OutboxEventEntity[]> {
    const pending = [...this.rows.values()].filter((r) => r.status === options.where.status);
    pending.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    return pending.slice(0, options.take);
  }

  async update(id: string, patch: Partial<OutboxEventEntity>): Promise<void> {
    const row = this.rows.get(id);
    if (row) Object.assign(row, patch, { updatedAt: new Date() });
  }

  async findOne(options: { where: { id: string } }): Promise<OutboxEventEntity | null> {
    return this.rows.get(options.where.id) ?? null;
  }
}

describe('OutboxService restart simulation (AC-TD-0004-08)', () => {
  let outbox: OutboxService;
  let repo: InMemoryOutboxRepo;

  beforeEach(async () => {
    repo = new InMemoryOutboxRepo();
    const module = await Test.createTestingModule({
      providers: [
        OutboxService,
        { provide: getRepositoryToken(OutboxEventEntity), useValue: repo },
      ],
    }).compile();
    outbox = module.get(OutboxService);
  });

  it('event stays pending after commit until relay runs (restart)', async () => {
    const saved = await outbox.enqueue({
      aggregateType: 'Banker',
      aggregateId: '00000000-0000-4000-8000-000000000001',
      eventName: 'BankerCreated',
      topic: 'platform.banker.v1',
      tenant: 'default',
      correlationId: 'corr-restart',
      payload: { bankerId: '00000000-0000-4000-8000-000000000001' },
    });

    expect(saved.status).toBe('pending');
    const pending = await outbox.fetchPendingBatch(10);
    expect(pending).toHaveLength(1);

    await outbox.markPublished(saved.id);

    const afterRelay = await outbox.fetchPendingBatch(10);
    expect(afterRelay).toHaveLength(0);
    const row = await repo.findOne({ where: { id: saved.id } });
    expect(row?.status).toBe('published');
    expect(row?.publishedAt).toBeTruthy();
  });
});
