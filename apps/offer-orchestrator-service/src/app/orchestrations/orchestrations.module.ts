import { Module } from '@nestjs/common';
import { OrchestrationsController } from './orchestrations.controller';
import { OrchestrationsService } from './orchestrations.service';

@Module({
  controllers: [OrchestrationsController],
  providers: [OrchestrationsService],
})
export class OrchestrationsModule {}
