import { Logger } from '@nestjs/common';
import { Kafka, type Consumer, type EachMessagePayload } from 'kafkajs';

export type KafkaEventEnvelope = {
  eventId: string;
  eventName: string;
  eventVersion: string;
  occurredAt: string;
  tenant: string;
  correlationId: string;
  payload: Record<string, unknown>;
};

export type KafkaEventHandler = (envelope: KafkaEventEnvelope) => Promise<void>;

export class KafkaTopicConsumer {
  private readonly logger = new Logger(KafkaTopicConsumer.name);
  private consumer?: Consumer;
  private running = false;

  constructor(
    private readonly options: {
      brokers: string[];
      clientId: string;
      groupId: string;
      topic: string;
      fromBeginning?: boolean;
    },
  ) {}

  async start(handler: KafkaEventHandler): Promise<void> {
    if (this.running) return;
    const kafka = new Kafka({
      clientId: this.options.clientId,
      brokers: this.options.brokers,
    });
    this.consumer = kafka.consumer({ groupId: this.options.groupId });
    await this.consumer.connect();
    await this.consumer.subscribe({
      topic: this.options.topic,
      fromBeginning: this.options.fromBeginning ?? false,
    });
    this.running = true;
    await this.consumer.run({
      eachMessage: async ({ message }: EachMessagePayload) => {
        if (!message.value) return;
        try {
          const envelope = JSON.parse(message.value.toString()) as KafkaEventEnvelope;
          if (envelope.eventName && envelope.payload) {
            await handler(envelope);
          }
        } catch (err) {
          this.logger.error(`Kafka handler error: ${String(err)}`);
        }
      },
    });
    this.logger.log(
      `Consuming ${this.options.topic} as ${this.options.groupId}`,
    );
  }

  async stop(): Promise<void> {
    if (!this.consumer) return;
    await this.consumer.disconnect().catch(() => undefined);
    this.consumer = undefined;
    this.running = false;
  }
}
