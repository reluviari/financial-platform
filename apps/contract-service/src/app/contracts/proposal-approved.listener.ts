import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { KafkaTopics, ProposalApprovedV1 } from '@platform/event-schemas';
import { KafkaTopicConsumer } from '@platform/messaging';
import { ContractsService } from './contracts.service';

@Injectable()
export class ProposalApprovedListener implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ProposalApprovedListener.name);
  private consumer?: KafkaTopicConsumer;

  constructor(private readonly contracts: ContractsService) {}

  async onModuleInit(): Promise<void> {
    const brokers = (process.env['KAFKA_BROKERS'] ?? 'localhost:29092').split(',');
    if (process.env['KAFKA_CONSUMER_ENABLED'] === 'false') {
      this.logger.warn('Kafka consumer disabled');
      return;
    }
    this.consumer = new KafkaTopicConsumer({
      brokers,
      clientId: process.env['KAFKA_CLIENT_ID'] ?? 'contract-service',
      groupId: process.env['KAFKA_GROUP_ID'] ?? 'contract-service-proposals',
      topic: KafkaTopics.Proposals,
    });
    try {
      await this.consumer.start(async (envelope) => {
        if (envelope.eventName !== 'ProposalApproved') return;
        const parsed = ProposalApprovedV1.parse(envelope);
        await this.contracts.handleProposalApproved(parsed, envelope.correlationId);
      });
    } catch (err) {
      this.logger.warn(`Kafka consumer failed to start: ${String(err)}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.consumer?.stop();
  }
}
