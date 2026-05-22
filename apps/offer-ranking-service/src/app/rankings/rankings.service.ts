import { Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RankingsService {
  private readonly logger = new Logger(RankingsService.name);
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env['REDIS_HOST'] ?? 'localhost',
      port: Number(process.env['REDIS_PORT'] ?? 6379),
      maxRetriesPerRequest: 1,
      lazyConnect: true,
    });
    void this.redis.connect().catch(() => {
      this.logger.warn('Redis unavailable for ranking cache');
    });
  }

  private key(simulationId: string): string {
    return `simulation:${simulationId}:offers`;
  }

  async ingest(simulationId: string, offer: Record<string, unknown>): Promise<void> {
    const listKey = this.key(simulationId);
    await this.redis.rpush(listKey, JSON.stringify(offer));
    await this.redis.expire(listKey, 3600);
  }

  async getRanked(simulationId: string): Promise<Record<string, unknown>[]> {
    const raw = await this.redis.lrange(this.key(simulationId), 0, -1);
    const offers = raw.map((s) => JSON.parse(s) as Record<string, unknown>);
    return offers.sort(
      (a, b) => Number(a['ratePercent'] ?? 999) - Number(b['ratePercent'] ?? 999),
    );
  }
}
