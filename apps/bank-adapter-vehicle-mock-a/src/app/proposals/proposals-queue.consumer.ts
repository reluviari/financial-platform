import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitQueues } from '@platform/command-schemas';
import { RABBITMQ_CLIENT, type RabbitMqClient } from '@platform/messaging';
import { ProposalsService } from './proposals.service';

@Injectable()
export class ProposalsQueueConsumer implements OnModuleInit {
  private readonly logger = new Logger(ProposalsQueueConsumer.name);
  private readonly queue = RabbitQueues.SubmitProposalVehicleMockA;

  constructor(
    @Inject(RABBITMQ_CLIENT) private readonly rabbit: RabbitMqClient,
    private readonly proposals: ProposalsService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (process.env['RABBIT_CONSUMER_ENABLED'] === 'false') return;
    try {
      await this.rabbit.assertQueue(this.queue);
      await this.rabbit.consume(this.queue, async (raw) => {
        await this.proposals.submitProposal(raw);
      });
      this.logger.log(`Consuming ${this.queue}`);
    } catch (err) {
      this.logger.warn(`Proposal consumer not started: ${String(err)}`);
    }
  }
}
