import { Module } from '@nestjs/common';
import { MessagingModule } from '@platform/messaging';
import { OrchestrationsController } from './orchestrations.controller';
import { OrchestrationsService } from './orchestrations.service';
import { SimulationCreatedListener } from './simulation-created.listener';

@Module({
  imports: [MessagingModule],
  controllers: [OrchestrationsController],
  providers: [OrchestrationsService, SimulationCreatedListener],
})
export class OrchestrationsModule {}
