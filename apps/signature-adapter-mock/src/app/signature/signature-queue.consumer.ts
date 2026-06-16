import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitQueues } from '@platform/command-schemas';
import { RABBITMQ_CLIENT, type RabbitMqClient } from '@platform/messaging';
import { SignatureService } from './signature.service';

@Injectable()
export class SignatureQueueConsumer implements OnModuleInit {
  private readonly logger = new Logger(SignatureQueueConsumer.name);
  private readonly queue = RabbitQueues.RequestSignature;

  constructor(
    @Inject(RABBITMQ_CLIENT) private readonly rabbit: RabbitMqClient,
    private readonly signature: SignatureService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (process.env['RABBIT_CONSUMER_ENABLED'] === 'false') return;
    try {
      await this.rabbit.assertQueue(this.queue);
      await this.rabbit.consume(this.queue, async (raw) => {
        await this.signature.requestSignature(raw);
      });
      this.logger.log(`Consuming ${this.queue}`);
    } catch (err) {
      this.logger.warn(`Signature consumer not started: ${String(err)}`);
    }
  }
}
