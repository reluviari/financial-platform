import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { platformLoggerModule } from '@platform/logging';
import { platformDatabaseModule } from '@platform/persistence';
import { OutboxEventEntity } from '@platform/outbox';
import { ProposalDocumentEntity } from './entities/proposal-document.entity';
import { ProposalEntity } from './entities/proposal.entity';
import { ProposalsModule } from './proposals/proposals.module';
import { HealthModule } from './health/health.module';
import { InitProposal1730000000012 } from '../migrations/1730000000012-InitProposal';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    platformLoggerModule({ serviceName: 'proposal-service' }),
    platformDatabaseModule({
      serviceName: 'proposal-service',
      entities: [ProposalEntity, ProposalDocumentEntity, OutboxEventEntity],
      migrations: [InitProposal1730000000012],
      migrationsRun: true,
    }),
    ProposalsModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, transform: true }),
    },
  ],
})
export class AppModule {}
