import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  institutionQueueByVaultRef,
  RequestBankOfferV1,
} from '@platform/command-schemas';
import { RABBITMQ_CLIENT, type RabbitMqClient } from '@platform/messaging';
import axios from 'axios';
import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';

export interface OrchestrateInput {
  simulationId: string;
  bankerId: string;
  customerId: string;
  productVertical: string;
  requestedAmount: number;
  desiredTermMonths: number;
  vehicle: Record<string, unknown>;
}

interface InstitutionView {
  id: string;
  credentialVaultRef: string;
}

@Injectable()
export class OrchestrationsService {
  private readonly logger = new Logger(OrchestrationsService.name);
  private readonly timeoutMs = Number(process.env['ORCHESTRATOR_TIMEOUT_MS'] ?? 1500);
  private readonly catalogUrl =
    process.env['CATALOG_SERVICE_URL'] ?? 'http://localhost:3003';
  private readonly institutionUrl =
    process.env['INSTITUTION_SERVICE_URL'] ?? 'http://localhost:3008';
  private redis: Redis;

  constructor(
    @Inject(RABBITMQ_CLIENT) private readonly rabbit: RabbitMqClient,
  ) {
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

  async orchestrateFromEvent(
    input: OrchestrateInput,
    correlationId: string,
  ): Promise<{ institutionsQueued: number }> {
    const key = `simulation:${input.simulationId}:status`;
    await this.redis.set(key, 'in_progress', 'EX', 3600);

    const institutions = await this.resolveEligibleInstitutions(input.bankerId);
    let queued = 0;

    for (const institution of institutions) {
      const queue = institutionQueueByVaultRef[institution.credentialVaultRef];
      if (!queue) {
        this.logger.warn(
          `No adapter queue for vault ref ${institution.credentialVaultRef}`,
        );
        continue;
      }
      const command = RequestBankOfferV1.parse({
        commandId: randomUUID(),
        commandName: 'RequestBankOffer',
        commandVersion: 'v1',
        issuedAt: new Date().toISOString(),
        tenant: 'default',
        correlationId,
        payload: {
          simulationId: input.simulationId,
          institutionId: institution.id,
          bankerId: input.bankerId,
          customerId: input.customerId,
          productVertical: 'vehicle-financing',
          requestedAmount: input.requestedAmount,
          desiredTermMonths: input.desiredTermMonths,
          vehicle: input.vehicle as {
            brand: string;
            model: string;
            year: number;
            assetValue: number;
          },
          timeoutMs: this.timeoutMs,
        },
      });
      await this.rabbit.assertQueue(queue);
      await this.rabbit.publish({
        queue,
        message: command,
        correlationId,
        messageId: command.commandId,
      });
      queued += 1;
    }

    if (queued === 0) {
      await this.redis.set(key, 'expired', 'EX', 3600);
    }

    this.logger.log(
      `Simulation ${input.simulationId}: queued ${queued} RequestBankOffer command(s)`,
    );
    return { institutionsQueued: queued };
  }

  /** HTTP trigger kept for tests and manual replay (same path as Kafka consumer). */
  async orchestrate(
    input: OrchestrateInput,
    correlationId: string,
  ): Promise<{ institutionsQueued: number }> {
    return this.orchestrateFromEvent(input, correlationId);
  }

  private async resolveEligibleInstitutions(bankerId: string): Promise<InstitutionView[]> {
    const { data: products } = await axios.get<
      Array<{ eligible: boolean; institutionIds: string[] }>
    >(`${this.catalogUrl}/api/v1/products/available`, {
      params: { bankerId },
      timeout: 5000,
    });
    const ids = new Set<string>();
    for (const product of products ?? []) {
      if (!product.eligible) continue;
      for (const id of product.institutionIds ?? []) {
        ids.add(id);
      }
    }
    const institutions: InstitutionView[] = [];
    for (const id of ids) {
      try {
        const { data } = await axios.get<InstitutionView>(
          `${this.institutionUrl}/api/v1/institutions/${id}`,
          { timeout: 3000 },
        );
        if (data?.id && data.credentialVaultRef) {
          institutions.push(data);
        }
      } catch (err) {
        this.logger.warn(`Institution ${id} lookup failed: ${String(err)}`);
      }
    }
    return institutions;
  }
}
