import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import Redis from 'ioredis';

export interface OrchestrateInput {
  simulationId: string;
  bankerId: string;
  customerId: string;
  productVertical: string;
  requestedAmount: number;
  desiredTermMonths: number;
  vehicle: Record<string, unknown>;
  adapterUrls: string[];
  institutionIds?: string[];
}

@Injectable()
export class OrchestrationsService {
  private readonly logger = new Logger(OrchestrationsService.name);
  private readonly timeoutMs = Number(process.env['ORCHESTRATOR_TIMEOUT_MS'] ?? 1500);
  private readonly rankingUrl =
    process.env['OFFER_RANKING_SERVICE_URL'] ?? 'http://localhost:3007';
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env['REDIS_HOST'] ?? 'localhost',
      port: Number(process.env['REDIS_PORT'] ?? 6379),
      maxRetriesPerRequest: 1,
      lazyConnect: true,
    });
    void this.redis.connect().catch(() => {
      this.logger.warn('Redis not available; orchestration state will be in-memory only');
    });
  }

  async orchestrate(input: OrchestrateInput, correlationId: string): Promise<{ offersReceived: number }> {
    const key = `simulation:${input.simulationId}:status`;
    await this.redis.set(key, 'in_progress', 'EX', 3600);

    const requests = input.adapterUrls.map((baseUrl, index) =>
      axios.post(
        `${baseUrl}/api/v1/offers/request`,
        {
          simulationId: input.simulationId,
          institutionId: input.institutionIds?.[index] ?? `vehicle-mock-${index === 0 ? 'a' : 'b'}`,
          bankerId: input.bankerId,
          customerId: input.customerId,
          requestedAmount: input.requestedAmount,
          desiredTermMonths: input.desiredTermMonths,
          vehicle: input.vehicle,
        },
        {
          headers: { 'x-correlation-id': correlationId },
          timeout: this.timeoutMs,
          validateStatus: () => true,
        },
      ),
    );

    const results = await Promise.allSettled(requests);
    let offersReceived = 0;

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;
      const { status, data } = result.value;
      if (status >= 200 && status < 300 && data?.offer) {
        offersReceived += 1;
        await axios.post(
          `${this.rankingUrl}/api/v1/offers/ingest`,
          {
            simulationId: input.simulationId,
            offer: data.offer,
          },
          { headers: { 'x-correlation-id': correlationId }, timeout: 5000 },
        );
      }
    }

    await this.redis.set(
      `simulation:${input.simulationId}:status`,
      offersReceived > 0 ? 'offers-received' : 'expired',
      'EX',
      3600,
    );
    this.logger.log(
      `Simulation ${input.simulationId}: ${offersReceived}/${input.adapterUrls.length} offers within ${this.timeoutMs}ms`,
    );
    return { offersReceived };
  }
}
