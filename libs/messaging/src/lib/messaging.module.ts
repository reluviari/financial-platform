import { Global, Module } from '@nestjs/common';
import { RabbitMqClient } from './rabbitmq';

export const RABBITMQ_CLIENT = Symbol('RABBITMQ_CLIENT');

@Global()
@Module({
  providers: [
    {
      provide: RABBITMQ_CLIENT,
      useFactory: () => new RabbitMqClient(),
    },
  ],
  exports: [RABBITMQ_CLIENT],
})
export class MessagingModule {}
