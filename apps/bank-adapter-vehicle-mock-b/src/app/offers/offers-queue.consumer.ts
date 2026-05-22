import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
  RabbitQueues,
  RequestBankOfferV1,
} from '@platform/command-schemas';
import { CORRELATION_HEADER } from '@platform/correlation';
import { RABBITMQ_CLIENT, type RabbitMqClient } from '@platform/messaging';
import axios from 'axios';
import { OffersService } from './offers.service';

@Injectable()
export class OffersQueueConsumer implements OnModuleInit {
  private readonly logger = new Logger(OffersQueueConsumer.name);
  private readonly rankingUrl =
    process.env['OFFER_RANKING_SERVICE_URL'] ?? 'http://localhost:3007';
  private readonly queue = RabbitQueues.RequestBankOfferVehicleMockB;

  constructor(
    @Inject(RABBITMQ_CLIENT) private readonly rabbit: RabbitMqClient,
    private readonly offers: OffersService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (process.env['RABBIT_CONSUMER_ENABLED'] === 'false') return;
    try {
      await this.rabbit.assertQueue(this.queue);
      await this.rabbit.consume(this.queue, async (raw, meta) => {
        const cmd = RequestBankOfferV1.parse(raw);
        const p = cmd.payload;
        const result = await this.offers.requestOffer({
          simulationId: p.simulationId,
          institutionId: p.institutionId,
          requestedAmount: p.requestedAmount,
          desiredTermMonths: p.desiredTermMonths,
          vehicle: p.vehicle,
          timeoutMs: p.timeoutMs,
        });
        if (!result?.offer) return;
        const correlationId = meta.correlationId ?? cmd.correlationId;
        await axios.post(
          `${this.rankingUrl}/api/v1/offers/ingest`,
          { simulationId: p.simulationId, offer: result.offer },
          {
            headers: { [CORRELATION_HEADER]: correlationId },
            timeout: 5000,
          },
        );
        this.logger.log(`Offer ingested for simulation ${p.simulationId}`);
      });
      this.logger.log(`Consuming ${this.queue}`);
    } catch (err) {
      this.logger.warn(`Rabbit consumer not started: ${String(err)}`);
    }
  }
}
