import { Logger } from '@nestjs/common';
import amqp, { type Channel, type ConsumeMessage } from 'amqplib';

type AmqpConnection = Awaited<ReturnType<typeof amqp.connect>>;

export interface RabbitPublishOptions {
  queue: string;
  message: unknown;
  correlationId?: string;
  messageId?: string;
}

export type RabbitMessageHandler = (
  payload: unknown,
  meta: { correlationId?: string; messageId?: string },
) => Promise<void>;

export class RabbitMqClient {
  private readonly logger = new Logger(RabbitMqClient.name);
  private connection?: AmqpConnection;
  private channel?: Channel;
  private connecting = false;

  constructor(
    private readonly url = process.env['RABBITMQ_URL'] ?? 'amqp://platform:platform@localhost:5672',
  ) {}

  async connect(): Promise<Channel> {
    if (this.channel) return this.channel;
    if (this.connecting) {
      await new Promise((r) => setTimeout(r, 200));
      return this.connect();
    }
    this.connecting = true;
    try {
      const conn = await amqp.connect(this.url);
      this.connection = conn;
      const ch = await conn.createChannel();
      this.channel = ch;
      conn.on('error', (err: Error) => {
        this.logger.warn(`RabbitMQ connection error: ${String(err)}`);
        this.channel = undefined;
        this.connection = undefined;
      });
      conn.on('close', () => {
        this.channel = undefined;
        this.connection = undefined;
      });
      return ch;
    } finally {
      this.connecting = false;
    }
  }

  async assertQueue(queue: string, dlx?: string): Promise<void> {
    const ch = await this.connect();
    if (dlx) {
      await ch.assertExchange(dlx, 'fanout', { durable: true });
      await ch.assertQueue(`${queue}.dlq`, { durable: true });
      await ch.bindQueue(`${queue}.dlq`, dlx, '');
    }
    await ch.assertQueue(queue, {
      durable: true,
      arguments: dlx
        ? { 'x-dead-letter-exchange': dlx, 'x-message-ttl': 300000 }
        : undefined,
    });
  }

  async publish(opts: RabbitPublishOptions): Promise<void> {
    const ch = await this.connect();
    await ch.assertQueue(opts.queue, { durable: true });
    const body = Buffer.from(JSON.stringify(opts.message));
    ch.sendToQueue(opts.queue, body, {
      persistent: true,
      contentType: 'application/json',
      correlationId: opts.correlationId,
      messageId: opts.messageId,
    });
  }

  async consume(queue: string, handler: RabbitMessageHandler): Promise<void> {
    const ch = await this.connect();
    await ch.assertQueue(queue, { durable: true });
    await ch.consume(queue, (msg: ConsumeMessage | null) => {
      if (!msg) return;
      void (async () => {
        try {
          const payload = JSON.parse(msg.content.toString()) as unknown;
          await handler(payload, {
            correlationId: msg.properties.correlationId,
            messageId: msg.properties.messageId,
          });
          ch.ack(msg);
        } catch (err) {
          this.logger.error(`Rabbit consumer error on ${queue}: ${String(err)}`);
          ch.nack(msg, false, false);
        }
      })();
    });
  }

  async close(): Promise<void> {
    await this.channel?.close().catch(() => undefined);
    this.channel = undefined;
    this.connection = undefined;
  }
}
