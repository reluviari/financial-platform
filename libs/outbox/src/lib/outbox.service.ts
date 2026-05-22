import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { OutboxEventEntity } from './outbox.entity';

export interface EnqueueOutboxInput {
  aggregateType: string;
  aggregateId: string;
  eventName: string;
  topic: string;
  tenant: string;
  correlationId: string;
  payload: Record<string, unknown>;
  eventVersion?: string;
}

@Injectable()
export class OutboxService {
  constructor(
    @InjectRepository(OutboxEventEntity)
    private readonly repo: Repository<OutboxEventEntity>,
  ) {}

  async enqueue(
    input: EnqueueOutboxInput,
    manager?: EntityManager,
  ): Promise<OutboxEventEntity> {
    const repo = manager ? manager.getRepository(OutboxEventEntity) : this.repo;
    const row = repo.create({
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      eventName: input.eventName,
      topic: input.topic,
      tenant: input.tenant,
      correlationId: input.correlationId,
      payload: input.payload,
      eventVersion: input.eventVersion ?? 'v1',
      status: 'pending',
      publishedAt: null,
      lastError: null,
    });
    return repo.save(row);
  }

  async fetchPendingBatch(limit = 50): Promise<OutboxEventEntity[]> {
    return this.repo.find({
      where: { status: 'pending' },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  async markPublished(id: string): Promise<void> {
    await this.repo.update(id, {
      status: 'published',
      publishedAt: new Date(),
      lastError: null,
    });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await this.repo.update(id, { status: 'failed', lastError: error });
  }

  async deletePublishedOlderThan(cutoff: Date, batchSize: number): Promise<number> {
    const rows = await this.repo.find({
      where: { status: 'published' },
      order: { publishedAt: 'ASC' },
      take: batchSize,
    });
    const toDelete = rows.filter((r) => r.publishedAt && r.publishedAt < cutoff);
    if (toDelete.length === 0) return 0;
    await this.repo.remove(toDelete);
    return toDelete.length;
  }
}
