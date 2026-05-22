import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, type Producer } from 'kafkajs';
import { OutboxService } from './outbox.service';

@Injectable()
export class KafkaOutboxRelay implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaOutboxRelay.name);
  private producer!: Producer;
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(private readonly outbox: OutboxService) {}

  async onModuleInit(): Promise<void> {
    const brokers = (process.env['KAFKA_BROKERS'] ?? 'localhost:29092').split(',');
    const clientId = process.env['KAFKA_CLIENT_ID'] ?? 'outbox-relay';
    const kafka = new Kafka({ clientId, brokers });
    this.producer = kafka.producer();
    try {
      await this.producer.connect();
      this.logger.log(`Kafka producer connected (${brokers.join(',')})`);
    } catch (err) {
      this.logger.warn(`Kafka unavailable at startup; relay will retry: ${String(err)}`);
    }
    this.timer = setInterval(() => void this.tick(), 2000);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    if (this.producer) await this.producer.disconnect().catch(() => undefined);
  }

  async tick(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      if (!this.producer) return;
      const batch = await this.outbox.fetchPendingBatch(50);
      for (const row of batch) {
        const envelope = {
          eventId: row.id,
          eventName: row.eventName,
          eventVersion: row.eventVersion,
          occurredAt: row.createdAt.toISOString(),
          tenant: row.tenant,
          correlationId: row.correlationId,
          payload: row.payload,
        };
        try {
          await this.producer.send({
            topic: row.topic,
            messages: [
              {
                key: row.aggregateId,
                value: JSON.stringify(envelope),
                headers: { correlationId: row.correlationId },
              },
            ],
          });
          await this.outbox.markPublished(row.id);
        } catch (err) {
          await this.outbox.markFailed(row.id, String(err));
          this.logger.error(`Failed to publish outbox ${row.id}: ${String(err)}`);
        }
      }
    } finally {
      this.running = false;
    }
  }
}
