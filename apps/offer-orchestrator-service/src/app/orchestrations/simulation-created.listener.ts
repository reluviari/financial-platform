import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CreditSimulationCreatedV1, KafkaTopics } from '@platform/event-schemas';
import { KafkaTopicConsumer } from '@platform/messaging';
import { OrchestrationsService } from './orchestrations.service';

@Injectable()
export class SimulationCreatedListener implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SimulationCreatedListener.name);
  private consumer?: KafkaTopicConsumer;

  constructor(private readonly orchestrations: OrchestrationsService) {}

  async onModuleInit(): Promise<void> {
    const brokers = (process.env['KAFKA_BROKERS'] ?? 'localhost:29092').split(',');
    const enabled = process.env['KAFKA_CONSUMER_ENABLED'] !== 'false';
    if (!enabled) {
      this.logger.warn('Kafka consumer disabled (KAFKA_CONSUMER_ENABLED=false)');
      return;
    }
    this.consumer = new KafkaTopicConsumer({
      brokers,
      clientId: process.env['KAFKA_CLIENT_ID'] ?? 'offer-orchestrator',
      groupId: process.env['KAFKA_GROUP_ID'] ?? 'offer-orchestrator-simulation',
      topic: KafkaTopics.CreditSimulation,
    });
    try {
      await this.consumer.start(async (envelope) => {
        if (envelope.eventName !== 'CreditSimulationCreated') return;
        const parsed = CreditSimulationCreatedV1.parse(envelope);
        const p = parsed.payload;
        await this.orchestrations.orchestrateFromEvent(
          {
            simulationId: p.simulationId,
            bankerId: p.bankerId,
            customerId: p.customerId,
            productVertical: p.productVertical,
            requestedAmount: p.requestedAmount,
            desiredTermMonths: p.desiredTermMonths,
            vehicle: p.vehicle as Record<string, unknown>,
          },
          envelope.correlationId,
        );
      });
    } catch (err) {
      this.logger.warn(`Kafka consumer failed to start: ${String(err)}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.consumer?.stop();
  }
}
